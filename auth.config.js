import { Auth } from 'auth.js';
require('dotenv').config();

const auth = new Auth({
    secret: process.env.AUTH_SECRET,
    providers: [],
});

export default auth;
