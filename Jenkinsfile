pipeline {
  agent {
    docker {
      image 'wormwood001/playwright-with-docker:v1.43.0'
      args  '-v /var/run/docker.sock:/var/run/docker.sock -u root \
             -v $WORKSPACE/.docker-cache:/root/.cache \
             -v $WORKSPACE/.npm:/root/.npm'
    }
  }

  environment {
    TOTAL_SHARDS       = '2'
    BASE_DB_NAME       = 'automobilmart_test_shard_'
    COMPOSE_FILE       = 'docker/docker-compose.test.yml'
    BACKEND_CI_IMAGE   = 'backend-ci-image'
    BACKEND_IMAGE      = 'wormwood001/automobilmart-backend:dev'
    BACKEND_REPO       = 'https://github.com/Pybool/automobilmart.git#dev:server'
    SHARD_BASE_PORT    = '5001'
    PLAYWRIGHT_BROWSERS_PATH = '/root/.cache/playwright'
  }

  options {
    timeout(time: 60, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }

  stages {

    stage('Prepare Cache') {
      steps {
        sh '''
          mkdir -p $WORKSPACE/.docker-cache/playwright
          mkdir -p $WORKSPACE/.docker-cache/node_modules
          mkdir -p $WORKSPACE/.npm
          chmod -R 777 $WORKSPACE/.docker-cache
          echo "✅ Docker + Playwright + NPM cache folders ready"
        '''
      }
    }


    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Install Dependencies') {
      steps {
        sh '''
          # Only install Node modules if missing
          if [ ! -d "$WORKSPACE/.docker-cache/node_modules" ]; then
            npm ci --cache $WORKSPACE/.npm
            cp -r node_modules $WORKSPACE/.docker-cache/node_modules
          else
            echo "Node modules cache found, reusing..."
            cp -r $WORKSPACE/.docker-cache/node_modules node_modules
          fi

          # Only install Playwright browsers if missing
          if [ ! -d "$PLAYWRIGHT_BROWSERS_PATH" ]; then
            npx playwright install --with-deps
          else
            echo "Playwright browsers cache found, reusing..."
          fi

          npm install @automobilmart/autombilmart-backend-test-setup
        '''
      }
    }

    stage('Pull Backend Image') {
      steps { sh "docker pull ${BACKEND_IMAGE}" }
    }

    stage('Start Shared Infra') {
      steps {
        sh "docker compose -f ${COMPOSE_FILE} up -d --build"

        sh '''
          # Poll MongoDB
          for i in $(seq 1 30); do
            docker exec $(docker compose -f ${COMPOSE_FILE} ps -q mongodb-test) \
              mongosh --eval "db.adminCommand('ping')" --quiet && break
            echo "MongoDB not ready, attempt $i/30"
            sleep 3
          done

          # Poll Redis
          for i in $(seq 1 30); do
            docker exec $(docker compose -f ${COMPOSE_FILE} ps -q redis-test) \
              redis-cli ping | grep -q PONG && break
            echo "Redis not ready, attempt $i/30"
            sleep 3
          done
        '''
      }
    }

    stage('Shard Execution') {
      steps {
        script {
          def shards = [:]
          def totalShards = env.TOTAL_SHARDS.toInteger()

          for (int i = 0; i < totalShards; i++) {
            final int idx = i
            final int port = env.SHARD_BASE_PORT.toInteger() + idx

            shards["Shard ${idx + 1} of ${totalShards}"] = {
              withCredentials([
                string(credentialsId: 'GEMINI_API_KEY',     variable: 'GEMINI_API_KEY'),
                string(credentialsId: 'KIMBLEE_API_KEY',    variable: 'KIMBLEE_API_KEY'),
                string(credentialsId: 'JWT_SECRET',         variable: 'JWT_SECRET'),
                string(credentialsId: 'HUGGING_FACE_TOKEN', variable: 'HUGGING_FACE_TOKEN')
              ]) {
                def dbName          = "${env.BASE_DB_NAME}${idx}"
                def dbUri           = "mongodb://mongodb-test:27017/${dbName}"
                def backendName     = "backend-test-shard-${idx}"
                def redisDb         = idx
                def playwrightShard = "${idx + 1}/${totalShards}"

                try {
                  sh """
                    echo "==> Cleaning DB: ${dbName}"
                    TEST_MONGODB_URI=${dbUri} node scripts/clean-db.js

                    echo "==> Starting backend on port ${port}"
                    docker run -d \
                      --name ${backendName} \
                      --network host \
                      -e REDIS_URL=redis://redis-test:6379/${redisDb} \
                      -e NODE_ENV=dev \
                      -e DB_URI=${dbUri} \
                      -e PORT=${port} \
                      -e CORS_ORIGIN=http://localhost:4200 \
                      -e GEMINI_API_KEY=${GEMINI_API_KEY} \
                      -e KIMBLEE_API_KEY=${KIMBLEE_API_KEY} \
                      -e JWT_SECRET=${JWT_SECRET} \
                      -e EMBEDDING_TYPE=gemini \
                      -e HUGGING_FACE_TOKEN=${HUGGING_FACE_TOKEN} \
                      ${env.BACKEND_IMAGE}

                    echo "==> Waiting for backend health..."
                    for i in \$(seq 1 20); do
                      curl -sf http://localhost:${port}/health && break
                      echo "Backend not ready, attempt \$i/20"
                      sleep 3
                    done

                    echo "==> Seeding DB: ${dbName}"
                    npx db-seeder --cars 500 --db-uri ${dbUri}

                    echo "==> Running Playwright shard ${playwrightShard}"
                    BASE_URL=http://localhost:${port} \
                    TEST_MONGODB_URI=${dbUri} \
                    npx playwright test tests/api \
                      --shard=${playwrightShard} \
                      --reporter=html,line
                  """
                } finally {
                  sh """
                    echo "==> Tearing down backend container"
                    docker stop  ${backendName} || true
                    docker rm -f ${backendName} || true
                  """
                }
              }
            }
          }
          parallel shards
        }
      }
    }
  }

  post {
    always {
      sh 'npx playwright merge-reports --reporter html ./playwright-report || true'

      publishHTML([
        allowMissing         : true,
        alwaysLinkToLastBuild: true,
        keepAll              : true,
        reportDir            : 'playwright-report',
        reportFiles          : 'index.html',
        reportName           : 'Playwright Report'
      ])

      sh "docker compose -f ${COMPOSE_FILE} down -v || true"
      sh "docker rmi ${BACKEND_CI_IMAGE} || true"
      sh "docker rmi ${BACKEND_IMAGE} || true"

      archiveArtifacts(
        artifacts         : 'playwright-report/**,test-results/**',
        allowEmptyArchive : true
      )
    }

    success { echo '✅ All shards passed.' }
    failure { echo '❌ One or more shards failed — check the Playwright report.' }
  }
}
