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
    }

    post {
        success {
            echo 'Build, tests, Dependency-Check and SonarQube completed successfully!'
        }

        failure {
            echo 'Pipeline failed!'
        }
    }
}
