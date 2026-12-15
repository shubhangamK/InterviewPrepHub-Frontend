// Local development: the Spring backend running on this machine.
const BACKEND_URL = 'http://localhost:8080/api';

export const environment = {
    production: false,
    apis: {
        primary: BACKEND_URL,
        secondary: BACKEND_URL
    },
    featureXEnabled: true
};