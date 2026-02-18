pipeline {
  agent {
    docker {
      image 'wormwood001/playwright-with-docker:v1.43.0'
      args  '-v /var/run/docker.sock:/var/run/docker.sock -u root'
    }
  }

  environment {
    TOTAL_SHARDS  = '2'
    BASE_DB_NAME  = 'automobilmart_test_shard_'
    COMPOSE_FILE  = 'docker/docker-compose.test.yml'
    BACKEND_CI_IMAGE = 'backend-ci-image'
    BACKEND_IMAGE= 'wormwood001/automobilmart-backend:dev'
    BACKEND_REPO  = 'https://github.com/Pybool/automobilmart.git#dev:server'
    // Shard ports start at 5001 to avoid colliding with shared infra on 5000
    SHARD_BASE_PORT = '5001'
  }

  options {
    timeout(time: 60, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
    // ansiColor('xterm')
  }

  stages {

    // ─────────────────────────────────────────────
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    // ─────────────────────────────────────────────
    stage('Install Dependencies') {
      steps {
        sh 'npm ci'
        sh 'npx playwright install --with-deps'
        sh 'npm install @automobilmart/autombilmart-backend-test-setup'
      }
    }

    // ─────────────────────────────────────────────
    stage('Pull Backend Image') {
      steps {
        sh "docker pull ${BACKEND_IMAGE}"
      }
    }


    // ─────────────────────────────────────────────
    stage('Start Shared Infra') {
      steps {
        sh "docker-compose -f ${COMPOSE_FILE} up -d --build"

        // Poll until MongoDB is ready instead of a blind sleep
        sh '''
          echo "Waiting for MongoDB..."
          for i in $(seq 1 30); do
            docker exec $(docker-compose -f docker/docker-compose.test.yml ps -q mongodb-test) \
              mongosh --eval "db.adminCommand('ping')" --quiet && break
            echo "  attempt $i/30 — retrying in 3s"
            sleep 3
          done
        '''

        // Poll until Redis is ready
        sh '''
          echo "Waiting for Redis..."
          for i in $(seq 1 30); do
            docker exec $(docker-compose -f docker/docker-compose.test.yml ps -q redis-test) \
              redis-cli ping | grep -q PONG && break
            echo "  attempt $i/30 — retrying in 3s"
            sleep 3
          done
        '''
      }
    }

    // ─────────────────────────────────────────────
    stage('Shard Execution') {
      steps {
        script {
          def shards = [:]
          def totalShards = env.TOTAL_SHARDS.toInteger()

          for (int i = 0; i < totalShards; i++) {
            final int idx = i
            // Ports: shard 0 → 5001, shard 1 → 5002, etc.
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
                def redisDb         = idx          // separate Redis logical DB per shard
                def playwrightShard = "${idx + 1}/${totalShards}"

                try {
                  sh """
                    # ── Clean database ──────────────────────────────────
                    echo "==> [Shard ${idx}] Cleaning DB: ${dbName}"
                    TEST_MONGODB_URI=${dbUri} node scripts/clean-db.js

                    # ── Start isolated backend container ────────────────
                    echo "==> [Shard ${idx}] Starting backend on port ${port}"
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

                    # ── Wait for backend health endpoint ─────────────────
                    echo "==> [Shard ${idx}] Waiting for backend health..."
                    for i in \$(seq 1 20); do
                      curl -sf http://localhost:${port}/health && break
                      echo "  attempt \$i/20 — retrying in 3s"
                      sleep 3
                    done

                    # ── Seed database ─────────────────────────────────────
                    echo "==> [Shard ${idx}] Seeding DB: ${dbName}"
                    npx db-seeder --cars 500 --db-uri ${dbUri}

                    # ── Run Playwright shard ──────────────────────────────
                    echo "==> [Shard ${idx}] Running Playwright shard ${playwrightShard}"
                    BASE_URL=http://localhost:${port} \
                    TEST_MONGODB_URI=${dbUri} \
                    npx playwright test tests/api \
                      --shard=${playwrightShard} \
                      --reporter=html,line
                  """
                } finally {
                  // Always clean up the backend container, even if tests fail
                  sh """
                    echo "==> [Shard ${idx}] Tearing down backend container"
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

  // ─────────────────────────────────────────────
  post {
    always {
      // Merge shard reports before publishing
      sh 'npx playwright merge-reports --reporter html ./playwright-report || true'

      publishHTML([
        allowMissing        : true,
        alwaysLinkToLastBuild: true,
        keepAll             : true,
        reportDir           : 'playwright-report',
        reportFiles         : 'index.html',
        reportName          : 'Playwright Report'
      ])

      // Tear down shared infra regardless of outcome
      sh "docker-compose -f ${COMPOSE_FILE} down -v || true"

      // Remove the backend CI image to keep the host clean
      sh "docker rmi ${BACKEND_CI_IMAGE} || true"

      // Remove the backend image to keep the host clean
      sh "docker rmi ${BACKEND_IMAGE} || true"

      // Archive test artifacts
      archiveArtifacts(
        artifacts        : 'playwright-report/**,test-results/**',
        allowEmptyArchive: true
      )
    }

    success {
      echo '✅ All shards passed.'
    }

    failure {
      echo '❌ One or more shards failed — check the Playwright report above.'
    }
  }
}