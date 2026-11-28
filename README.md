# Task Manager — Mini-projet DevSecOps

Application web de gestion de tâches développée avec Java / Spring Boot et intégrée dans une chaîne DevSecOps utilisant Jenkins, Docker, Kubernetes et plusieurs outils d'analyse de sécurité.

## 1. Présentation du projet

L'objectif de ce projet est de développer une application de gestion de tâches et d'intégrer les pratiques DevSecOps tout au long du cycle de développement logiciel.

Le projet met en place un pipeline CI/CD avec Jenkins permettant d'automatiser :
- La compilation et les tests.
- L'analyse statique du code.
- L'analyse des dépendances.
- La construction et l'analyse de l'image Docker.
- La publication de l'image sur Docker Hub.
- Le déploiement sur Kubernetes.
- L'analyse dynamique de sécurité de l'application.

## 2. Fonctionnalités

L'application permet de :

- Afficher la liste des tâches.
- Ajouter une nouvelle tâche.
- Modifier une tâche existante.
- Supprimer une tâche.
- Modifier l'état d'une tâche (terminée ou non).
- Filtrer les tâches.
- Consulter des statistiques.

Chaque tâche contient :
- `id` : identifiant unique.
- `title` : titre de la tâche.
- `description` : description.
- `completed` : état d'achèvement.

## 3. Technologies utilisées

| Catégorie | Technologie |
|---|---|
| Langage | Java 25 |
| Framework | Spring Boot 4.0.0 |
| Build | Apache Maven |
| Frontend | HTML, CSS, JavaScript |
| Base de données | H2 (In-Memory) |
| Version Control | Git / GitHub |
| CI/CD | Jenkins |
| Analyse du code | SonarQube |
| Analyse des dépendances | OWASP Dependency-Check |
| Conteneurisation | Docker |
| Analyse d'image | Trivy |
| Registry | Docker Hub |
| Orchestration | Kubernetes |
| Environnement Kubernetes | Minikube |
| Analyse dynamique | OWASP ZAP |

## 4. Architecture de l'application

L'application utilise une architecture en couches :

- **Controller** : expose les endpoints REST.
- **Service** : contient la logique métier.
- **Repository** : gère l'accès aux données avec Spring Data JPA.
- **Model** : représente les entités de l'application.
- **Frontend** : interface utilisateur développée avec HTML, CSS et JavaScript.

Structure du frontend :

```text
src/main/resources/static/
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
### Base de données

L'application utilise **H2 en mémoire** pour stocker les données.

Les données sont réinitialisées lorsque l'application redémarre. Pour cette raison, le déploiement Kubernetes est configuré avec une seule réplique afin d'éviter les incohérences entre plusieurs instances utilisant des bases de données indépendantes.

## 5. API REST

L'application expose une API REST dont l'URL de base est :

`/api/tasks`

| Méthode HTTP | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Récupérer toutes les tâches |
| GET | `/api/tasks/{id}` | Récupérer une tâche par son identifiant |
| POST | `/api/tasks` | Ajouter une nouvelle tâche |
| PUT | `/api/tasks/{id}` | Modifier une tâche existante |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche |

## 6. Prérequis

Pour installer et exécuter le projet, les outils suivants sont nécessaires :

- Java 25
- Apache Maven
- Git
- Docker
- Minikube
- kubectl
- Jenkins (pour exécuter le pipeline CI/CD)

## 7. Installation et exécution locale

### Cloner le dépôt

```bash
git clone https://github.com/bkmk-ux/task-manager-devsecops.git
cd task-manager-devsecops
```

### Compiler le projet et exécuter les tests

```bash
mvn clean verify
```

Le projet contient six tests unitaires développés avec JUnit 5 et Mockito.

### Démarrer l'application

```bash
mvn spring-boot:run
```

L'interface web est accessible à l'adresse :

`http://localhost:8080`

L'API REST est accessible à l'adresse :

`http://localhost:8080/api/tasks`

> **Remarque :** La base H2 étant configurée en mémoire, les données ne sont pas conservées après l'arrêt ou le redémarrage de l'application.

## 8. Conteneurisation avec Docker

Le projet utilise un Dockerfile multi-stage pour compiler l'application et générer une image Docker destinée à son exécution.

### Construire l'image Docker

```bash
docker build -t task-manager:1.0 .
```

### Démarrer un conteneur

```bash
docker run -d \
  --name task-manager-container \
  -p 8080:8080 \
  task-manager:1.0
```

L'application sera accessible à l'adresse :

`http://localhost:8080`

### Publication sur Docker Hub

L'image Docker publiée est :

`mehrez012/task-manager:1.0`

Pour publier une nouvelle version de l'image :

```bash
docker tag task-manager:1.0 mehrez012/task-manager:1.0
docker push mehrez012/task-manager:1.0
```

> **Sécurité :** Les mots de passe et les jetons d'accès Docker Hub ne doivent jamais être enregistrés dans le dépôt Git.

## 9. Pipeline CI/CD avec Jenkins

Le pipeline CI/CD est défini dans le fichier `Jenkinsfile`, situé à la racine du projet.

Le job Jenkins utilisé est :

`task-manager-pipeline`

Il récupère le code source depuis le dépôt GitHub en utilisant la branche :

`develop`

### Étapes du pipeline

Le pipeline comprend huit étapes principales :

#### 1. Build and Test

Cette étape utilise Maven pour compiler l'application et exécuter les tests unitaires.

```bash
mvn clean verify
```

#### 2. OWASP Dependency-Check

Cette étape analyse les dépendances du projet afin d'identifier les vulnérabilités connues.

Les rapports d'analyse sont générés aux formats XML et HTML.

#### 3. SonarQube

SonarQube effectue une analyse statique du code source afin d'identifier les problèmes potentiels de qualité et de sécurité.

#### 4. Docker Build

Cette étape construit l'image Docker de l'application :

```bash
docker build -t task-manager:1.0 .
```

#### 5. Trivy Image Scan

Trivy analyse l'image Docker afin de détecter les vulnérabilités présentes dans ses composants.

Le pipeline est configuré pour échouer lorsqu'une vulnérabilité de niveau `HIGH` ou `CRITICAL` est détectée.

```bash
trivy image --timeout 20m \
  --severity HIGH,CRITICAL \
  --exit-code 1 \
  task-manager:1.0
```

#### 6. Docker Hub Push

Après la validation de l'image, celle-ci est publiée sur Docker Hub :

`mehrez012/task-manager:1.0`

#### 7. Kubernetes Deployment

Cette étape déploie l'application sur le cluster Kubernetes local Minikube en appliquant les fichiers YAML du projet.

#### 8. OWASP ZAP DAST

OWASP ZAP exécute un scan Baseline sur l'application déployée afin d'identifier certains problèmes de sécurité au niveau de l'application web.

Le rapport HTML généré est ensuite archivé dans Jenkins.

### Vue globale du pipeline

```text
GitHub (develop)
       |
       v
    Jenkins
       |
       v
  Build & Test
       |
       v
OWASP Dependency-Check
       |
       v
   SonarQube
       |
       v
   Docker Build
       |
       v
   Trivy Scan
       |
       v
 Docker Hub Push
       |
       v
Kubernetes Deployment
       |
       v
 OWASP ZAP Baseline
       |
       v
  Pipeline SUCCESS
```

> **Remarque :** Dans la configuration actuelle, le pipeline est déclenché manuellement depuis Jenkins à l'aide de l'option `Build Now`. Aucun webhook GitHub n'est configuré dans la version documentée.

## 10. Déploiement Kubernetes

Les fichiers de configuration Kubernetes sont organisés dans le dossier `k8s/` :

```text
k8s/
├── deployment.yaml
└── service.yaml
```

- `deployment.yaml` définit le déploiement de l'application.
- `service.yaml` expose l'application à travers un service Kubernetes de type `NodePort`.

### Démarrer Minikube

```bash
minikube start --driver=docker
```

### Déployer l'application

```bash
minikube kubectl -- apply -f k8s/deployment.yaml
minikube kubectl -- apply -f k8s/service.yaml
```

### Vérifier le déploiement

```bash
minikube kubectl -- get deployments
minikube kubectl -- get pods
minikube kubectl -- get services
```

### Accéder à l'application

Le service Kubernetes utilise le port `30080`.

L'application est accessible à l'adresse :

`http://192.168.49.2:30080`

L'API REST est accessible à l'adresse :

`http://192.168.49.2:30080/api/tasks`

Pour obtenir automatiquement l'adresse IP de Minikube :

```bash
minikube ip
```

Pour tester l'API :

```bash
curl http://$(minikube ip):30080/api/tasks
```

## 11. Résultats des analyses de sécurité

### SonarQube

L'analyse statique du code source a été exécutée avec succès.

Le projet est identifié dans SonarQube par la clé :

`task-manager`

Un Quality Gate bloquant n'est pas documenté comme étant configuré.

### OWASP Dependency-Check

L'analyse des dépendances a été exécutée avec succès.

Les rapports XML et HTML ont été générés afin de présenter les vulnérabilités connues détectées dans les dépendances du projet.

Une clé API NVD est utilisée à travers les credentials Jenkins. Cette clé reste confidentielle et ne doit pas être publiée dans le dépôt Git.

### Trivy

L'analyse de l'image Docker a identifié plusieurs vulnérabilités de niveaux `LOW` et `MEDIUM`.

Aucune vulnérabilité de niveau `HIGH` ou `CRITICAL` n'a été détectée dans le relevé utilisé pour valider le pipeline.

Le pipeline applique donc une politique bloquante pour les vulnérabilités `HIGH` et `CRITICAL`.

### OWASP ZAP

Le scan final OWASP ZAP Baseline a produit les résultats suivants :

| Niveau de sévérité | Nombre d'alertes |
|---|---:|
| High | 0 |
| Medium | 2 |
| Low | 5 |
| Informational | 3 |

Les alertes détectées concernent notamment certains en-têtes HTTP de sécurité absents.

Le rapport HTML généré est archivé dans Jenkins.

> **Important :** ZAP Baseline réalise principalement une analyse passive. Ses résultats ne constituent pas une garantie d'absence totale de vulnérabilités.

## 12. Limites connues

Les limites suivantes ont été identifiées dans la version actuelle du projet :

- H2 est une base de données en mémoire : les données sont perdues après le redémarrage de l'application.
- Le déploiement Kubernetes utilise une seule réplique en raison de la configuration actuelle de la base de données.
- Les manifestes Kubernetes ne définissent pas explicitement de readiness probes, de liveness probes ou de limites de ressources.
- Le Dockerfile ne configure pas explicitement un utilisateur non privilégié.
- Le pipeline Jenkins est déclenché manuellement.
- Le contrôle Trivy bloque les vulnérabilités `HIGH` et `CRITICAL`, mais accepte les niveaux de sévérité inférieurs.
- Un Quality Gate SonarQube bloquant n'est pas documenté comme étant configuré.
- Le scan ZAP Baseline ne remplace pas un audit de sécurité complet.

## 13. Liens du projet

### Dépôt GitHub

[Task Manager — GitHub Repository](https://github.com/bkmk-ux/task-manager-devsecops)

### Image Docker Hub

[Task Manager — Docker Hub](https://hub.docker.com/r/mehrez012/task-manager)

### Image publiée

```text
mehrez012/task-manager:1.0
```

## 14. Livrables du projet

Les principaux livrables sont :

- Code source Java / Spring Boot.
- Interface frontend HTML, CSS et JavaScript.
- Tests unitaires avec JUnit 5 et Mockito.
- Dockerfile pour la conteneurisation.
- Jenkinsfile pour l'automatisation du pipeline CI/CD.
- Manifestes Kubernetes (`deployment.yaml` et `service.yaml`).
- Image Docker publiée sur Docker Hub.
- Rapports d'analyse de sécurité générés par les outils intégrés.
- Documentation technique du projet.
