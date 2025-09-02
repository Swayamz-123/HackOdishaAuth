import axios from "axios";
import { ApiError } from "../utils/ApiError.js";

const getGoogleOAuthTokens = async (code) => {
    const googleTokenUrl = "https://oauth2.googleapis.com/token";
    const values = {
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_OAUTH_REDIRECT_URI,
        grant_type: "authorization_code",
    };

    try {
        const res = await axios.post(googleTokenUrl, new URLSearchParams(values).toString(), {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        });
        return res.data;
    } catch (error) {
        throw new ApiError(401, "Failed to exchange authorization code for tokens.");
    }
};

const getGoogleUserProfile = async (idToken, accessToken) => {
    const googleUserUrl = `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${accessToken}`;

    try {
        const res = await axios.get(googleUserUrl, {
            headers: {
                Authorization: `Bearer ${idToken}`,
            },
        });
        return res.data;
    } catch (error) {
        throw new ApiError(401, "Failed to get user profile from Google.");
    }
};

export { getGoogleOAuthTokens, getGoogleUserProfile };