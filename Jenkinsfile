pipeline {
    agent any

    environment {
        SUPABASE_PUBLISHABLE_KEY = credentials('supabase-publishable-key')
    }

    stages {
        stage('Install QA dependencies') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install chromium'
            }
        }

        stage('Black-box API tests') {
            steps {
                sh 'npm run test:api'
            }
        }

        stage('Black-box web tests') {
            steps {
                sh 'npm run test:web'
            }
        }
    }

    post {
        always {
            junit allowEmptyResults: true, testResults: 'test-results/junit/*.xml'
            archiveArtifacts allowEmptyArchive: true, artifacts: 'test-results/**/*'
        }
    }
}
