// Production settings. After your first Render deploy, put your Spring backend's URL below.
// Everything (login, companies, coding, AI, contact form, admin) goes to this one backend.
const BACKEND_URL = 'https://interviewprephub-8gbl.onrender.com/api';

export const environment = {
    production: true,
    apis: {
        primary: BACKEND_URL,
        secondary: BACKEND_URL
    },
    featureXEnabled: false
};
