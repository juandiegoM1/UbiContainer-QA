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

        stage('Automated Cucumber scenarios') {
            steps {
                sh 'npm run test:cucumber'
            }
        }
    }

    post {
        always {
            archiveArtifacts allowEmptyArchive: true, artifacts: 'test-results/**/*,reports/informe-pruebas.html'
        }
    }
}
