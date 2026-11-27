pipeline {
    agent any

    stages {
        stage('Build and Test') {
            steps {
                echo 'Building Task Manager...'
                sh 'mvn clean verify'
            }
        }

        stage('OWASP Dependency-Check') {
            steps {
                echo 'Scanning dependencies for vulnerabilities...'

                dependencyCheck(
                    additionalArguments: '--scan ./ --format XML --format HTML',
                    odcInstallation: 'Dependency-Check',
                    nvdCredentialsId: 'nvd-api-key'
                )

                dependencyCheckPublisher(
                    pattern: '**/dependency-check-report.xml'
                )
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    sh 'mvn sonar:sonar -Dsonar.projectKey=task-manager'
                }
            }
        }

        stage('Docker Build') {
            steps {
                echo 'Building Docker image...'
                sh 'docker build -t task-manager:1.0 .'
            }
        }

        stage('Trivy Image Scan') {
            steps {
                echo 'Scanning Docker image for vulnerabilities...'

                sh '''
                    trivy image \
                        --timeout 20m \
                        --severity HIGH,CRITICAL \
                        --exit-code 1 \
                        task-manager:1.0
                '''
            }
        }
    }

    post {
        success {
            echo 'Build, tests, Dependency-Check, SonarQube and Trivy completed successfully!'
        }

        failure {
            echo 'Pipeline failed!'
        }
    }
}
