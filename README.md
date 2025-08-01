## Getting Started

This is frontend project and its based on GraphQL architecture. Its is developed using React.js and below technologies are used:
- [Node.js](https://nodejs.org)
- [React Bootstrap](https://react-bootstrap.github.io/)
- [Font Awesome](https://fontawesome.com/docs/apis/javascript/import-icons)
- [Apollo Graphql](https://www.apollographql.com/docs/react/)

VS Code with the [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) extension is also recommended.
Just open the folder in the Dev Container and all required development tools will be installed and ready to go without affecting your main system.

## Installation

* `git clone <REPOSITORY_URL>`
* `cd <REPOSITORY_DIRECTORY>`
* `npm install`
* fill out *.env file* (see below)
* `npm start`
* visit app: `http://localhost:3000`

## .env file

You can fill out the environment variables in the environments/*.env* file.

```
ENVIRONMENT e.g. developement or production

API_URL e.g. http://localhost:4000/graphql

```

The `SECRET` is just a random string for your authentication. Keep all these information secure by adding in the *.env* file. No third-party should have access to this information.

## Start Server

`npm run start:dev`
It run application in development mode and use all configuration we have set in environments/.env.development file.

`npm run start:pro`
It run application in production mode and use all configuration we have set in environments/.env.production file.  


## Build

`npm build start:dev`
It build the application in development mode and use all configuration we have set in environments/.env.development file.

`npm build start:pro`
It build the application in production mode and use all configuration we have set in environments/.env.production file.