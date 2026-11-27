pipeline {
    agent any

    stages {
        stage('Build and Test') {
            steps {
                echo 'Building Task Manager...'
                sh 'mvn clean verify'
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
            echo 'Build, tests and SonarQube analysis completed successfully!'
        }

        failure {
            echo 'Pipeline failed!'
        }
    }
}
