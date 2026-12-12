pipeline {
    agent any

    environment {
        SUPABASE_PUBLISHABLE_KEY = credentials('supabase-publishable-key')
        WEB_BASE_URL = 'http://127.0.0.1:3001'
        API_BASE_URL = 'https://vszkvglofdnpwwrwhbod.supabase.co'
        BACKEND_BASE_URL = 'http://127.0.0.1:8000'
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

        stage('Automated dashboard and API scenarios') {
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
            archiveArtifacts allowEmptyArchive: true, artifacts: 'test-results/**/*,reports/informe-pruebas.html,test-cases/**/*'
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'test-results/cucumber-html',
                reportFiles: 'index.html',
                reportName: 'Reporte Cucumber'
            ])
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'reports',
                reportFiles: 'informe-pruebas.html',
                reportName: 'Catálogo de casos QA'
            ])
        }
    }
}
