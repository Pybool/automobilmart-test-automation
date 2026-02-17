pipeline {
  agent {
    docker {
      // Playwright official image with Node + browsers preinstalled
      image 'mcr.microsoft.com/playwright:v1.43.0-focal'
      args '-v /var/run/docker.sock:/var/run/docker.sock'
    }
  }

  environment {
    TOTAL_SHARDS = 2
    BASE_DB_NAME = "automobilmart_test_shard_"
    BASE_URL = "http://backend-test:5000"
  }

  stages {

    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install Dependencies') {
      steps {
        sh 'npm ci'
        sh 'npx playwright install'
        sh 'npm install @automobilmart/autombilmart-backend-test-setup'
      }
    }

    stage('Build Backend Image') {
      steps {
        sh '''
          docker build -t backend-ci-image \
          https://github.com/Pybool/automobilmart.git#dev:server
        '''
      }
    }

    stage('Start Mongo + Backend Infra') {
      steps {
        sh 'docker-compose -f docker/docker-compose.test.yml up -d --build'
        sh 'sleep 20'
      }
    }

    stage('Shard Execution') {
      steps {
        script {
          def shards = [:]

          for (int i = 0; i < env.TOTAL_SHARDS.toInteger(); i++) {
            final int shardIndex = i

            shards["Shard ${shardIndex}"] = {

              withCredentials([
                string(credentialsId: 'GEMINI_API_KEY', variable: 'GEMINI_API_KEY'),
                string(credentialsId: 'KIMBLEE_API_KEY', variable: 'KIMBLEE_API_KEY'),
                string(credentialsId: 'JWT_SECRET', variable: 'JWT_SECRET'),
                string(credentialsId: 'HUGGING_FACE_TOKEN', variable: 'HUGGING_FACE_TOKEN')
              ]) {

                def dbName = "automobilmart_test_shard_${shardIndex}"
                def dbUri = "mongodb://mongodb-test:27017/${dbName}"
                def backendContainer = "backend-test-${shardIndex}"

                sh """
                  echo "Cleaning DB ${dbName}"
                  TEST_MONGODB_URI=${dbUri} node scripts/clean-db.js

                  echo "Starting backend container for shard ${shardIndex}"
                  docker run -d \
                    --name ${backendContainer} \
                    --network host \
                    -e REDIS_URL=redis://redis-test:6379/${shardIndex} \
                    -e NODE_ENV=dev \
                    -e DB_URI=${dbUri} \
                    -e PORT=500${shardIndex} \
                    -e CORS_ORIGIN=http://localhost:4200 \
                    -e GEMINI_API_KEY=${GEMINI_API_KEY} \
                    -e KIMBLEE_API_KEY=${KIMBLEE_API_KEY} \
                    -e JWT_SECRET=${JWT_SECRET} \
                    -e EMBEDDING_TYPE=gemini \
                    -e HUGGING_FACE_TOKEN=${HUGGING_FACE_TOKEN} \
                    backend-ci-image

                  sleep 10

                  echo "Seeding DB ${dbName}"
                  npx db-seeder --cars 500 --db-uri ${dbUri}

                  echo "Running Playwright shard ${shardIndex}"
                  BASE_URL=http://localhost:500${shardIndex} \
                  TEST_MONGODB_URI=${dbUri} \
                  npx playwright test tests/api --shard=${shardIndex + 1}/${env.TOTAL_SHARDS}

                  echo "Stopping backend container"
                  docker stop ${backendContainer}
                  docker rm ${backendContainer}
                """
              }
            }
          }

          parallel shards
        }
      }
    }

    stage('Teardown') {
      steps {
        sh 'docker-compose -f docker/docker-compose.test.yml down -v'
      }
    }
  }

  post {
    always {
      publishHTML([
        allowMissing: true,
        alwaysLinkToLastBuild: true,
        keepAll: true,
        reportDir: 'playwright-report',
        reportFiles: 'index.html',
        reportName: 'Playwright Report'
      ])
    }
  }
}
