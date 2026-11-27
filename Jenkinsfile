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
    
	 stage('Docker Hub Push') {
            steps {
                echo 'Publishing Docker image to Docker Hub...'

                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKERHUB_USERNAME',
                    passwordVariable: 'DOCKERHUB_TOKEN'
                )]) {
                    sh '''
                        echo "$DOCKERHUB_TOKEN" | docker login \
                            -u "$DOCKERHUB_USERNAME" \
                            --password-stdin

                        docker tag task-manager:1.0 \
                            "$DOCKERHUB_USERNAME/task-manager:1.0"

                        docker push "$DOCKERHUB_USERNAME/task-manager:1.0"

                        docker logout
                    '''
                }
            }
        }
	}
    post {
        success {
            echo 'Build, tests, security scans and Docker Hub publishing completed successfully!'
        }

        failure {
            echo 'Pipeline failed!'
        }
    }
}
