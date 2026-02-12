pipeline {
  agent any

  environment {
    NODE_VERSION = '18'
    BASE_URL = credentials('staging-url')
    SLACK_WEBHOOK = credentials('slack-webhook-url')
  }

  parameters {
    choice(name: 'TEST_SUITE', choices: ['smoke', 'regression', 'api', 'all'], description: 'Select test suite')
    choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit', 'all'], description: 'Select browser')
    booleanParam(name: 'PARALLEL', defaultValue: true, description: 'Run tests in parallel')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Setup') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          sh 'npm ci'
          sh 'npx playwright install --with-deps'
        }
      }
    }

    stage('Lint & Type Check') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          sh 'npm run lint'
          sh 'npm run type-check'
        }
      }
    }

    stage('Run Tests') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          script {
            def testCommand = "npm run test:${params.TEST_SUITE}"
            if (params.PARALLEL) {
              testCommand += " -- --parallel"
            }
            sh testCommand
          }
        }
      }
    }

    stage('Generate Reports') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          sh 'npm run report:allure'
          sh 'npm run report:html'
        }
      }
    }

    stage('Publish Results') {
      steps {
        publishHTML([
          allowMissing: false,
          alwaysLinkToLastBuild: true,
          keepAll: true,
          reportDir: 'allure-report',
          reportFiles: 'index.html',
          reportName: 'Allure Report'
        ])

        junit 'reports/cucumber-junit.xml'
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'reports/**, screenshots/**, videos/**', allowEmptyArchive: true
    }

    success {
      slackSend(
        color: 'good',
        message: "✅ Tests PASSED: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
        channel: '#qa-automation',
        webhookUrl: env.SLACK_WEBHOOK
      )
    }

    failure {
      slackSend(
        color: 'danger',
        message: "🚨 Tests FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}\nView report: ${env.BUILD_URL}",
        channel: '#qa-automation',
        webhookUrl: env.SLACK_WEBHOOK
      )
    }
  }
}
