pipeline {
    agent any

    environment {
        SUPABASE_PUBLISHABLE_KEY = credentials('supabase-publishable-key')
    }

    stages {
        stage('Install QA dependencies') {
            steps {
                sh '''
                    export PATH="$HOME/.nodejs/bin:$PATH"
                    npm ci
                    npx playwright install chromium
                '''
            }
        }

        stage('Automated Cucumber scenarios') {
            steps {
                sh '''
                    export PATH="$HOME/.nodejs/bin:$PATH"
                    npm run test:cucumber
                '''
            }
        }
    }

    post {
        always {
            archiveArtifacts allowEmptyArchive: true, artifacts: 'test-results/**/*,reports/informe-pruebas.html'
        }
    }
}
