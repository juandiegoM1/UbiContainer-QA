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

        stage('Checkout mobile app source') {
            steps {
                dir('mobile-app') {
                    git branch: (env.MOBILE_APP_BRANCH ?: 'qa/ios-appium-build-fix'),
                        url: 'https://github.com/juandiegoM1/UbiContainer-.git'
                }
            }
        }

        stage('iOS simulator smoke test') {
            steps {
                catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                    sh '''
                        export PATH="/opt/homebrew/bin:/opt/homebrew/sbin:$HOME/.nodejs/bin:$PATH"
                        FLUTTER_HOME="${FLUTTER_HOME:-$HOME/flutter}"
                        export PATH="$FLUTTER_HOME/bin:$PATH"

                        if ! command -v flutter >/dev/null 2>&1; then
                            echo "Flutter no encontrado. Configure FLUTTER_HOME en Jenkins." >&2
                            exit 1
                        fi
                        if ! command -v pod >/dev/null 2>&1; then
                            echo "CocoaPods no encontrado. Verifique la instalación y PATH de Homebrew en Jenkins." >&2
                            exit 1
                        fi

                        flutter --version
                        pod --version
                        if ! npx appium driver list --installed | grep -qi xcuitest; then
                            echo "El driver Appium XCUITest no está instalado por npm ci." >&2
                            exit 1
                        fi

                        cd mobile-app
                        flutter pub get
                        cd ..
                        node scripts/prepare-ios-simulator-build.js
                        cd mobile-app
                        flutter build ios --simulator --debug --no-codesign
                        cd ..

                        npm run test:mobile:ios
                    '''
                }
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
                reportDir: 'test-results/mobile-ios',
                reportFiles: 'index.html',
                reportName: 'Prueba móvil iOS'
            ])
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'reports',
                reportFiles: 'informe-pruebas.html',
                reportName: 'Informe QA consolidado'
            ])
        }
    }
}
