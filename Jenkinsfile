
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

        stage('Kubernetes Deployment') {
            steps {
                echo 'Deploying Task Manager to Kubernetes...'

                sh '''
                    kubectl apply -f k8s/deployment.yaml
                    kubectl apply -f k8s/service.yaml

                    kubectl rollout restart deployment/task-manager

                    kubectl rollout status deployment/task-manager --timeout=180s
                '''
            }
        }
        stage('OWASP ZAP DAST') {
            steps {
                echo 'Running OWASP ZAP baseline security scan...'

                sh '''
                    docker run --rm --network host \
			--user "$(id -u):$(id -g)"\
			-e HOME=/zap/wrk \
                        -v "$WORKSPACE:/zap/wrk/:rw" \
                        ghcr.io/zaproxy/zaproxy:stable \
                        zap-baseline.py \
                        -t http://192.168.49.2:30080 \
                        -m 1 \
                        -I \
                        -r zap-report.html
                '''

                archiveArtifacts artifacts: 'zap-report.html', fingerprint: true
            }
        }
    }

    post {
        success {
            echo 'Build, tests, security scans, Docker Hub publishing and Kubernetes deployment completed successfully!'
        }

        failure {
            echo 'Pipeline failed!'
        }
    }
}
