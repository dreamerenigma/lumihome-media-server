import { firebaseAuth } from '../config/firebase.js';

export const authMiddleware = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    console.log('\n========== FIREBASE AUTH DEBUG ==========');
    console.log('Authorization exists:', !!authorization);
    console.log('Authorization starts with Bearer:', authorization?.startsWith('Bearer '));

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token is required',
      });
    }

    const idToken = authorization.slice(7).trim();

    console.log('Token type:', typeof idToken);
    console.log('Token exists:', !!idToken);
    console.log('Token length:', idToken.length);

    const parts = idToken.split('.');

    console.log('JWT segments:', parts.length);

    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }

    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf8'),
    );

    console.log('Token audience:', payload.aud);
    console.log('Token issuer:', payload.iss);
    console.log('Token subject exists:', !!payload.sub);

    const decodedToken = await firebaseAuth.verifyIdToken(idToken);

    req.user = decodedToken;
    req.userId = decodedToken.uid;

    console.log('Authenticated UID:', decodedToken.uid);
    console.log('========== AUTH SUCCESS ==========\n');

    next();
  } catch (error) {
    console.error('========== AUTH ERROR ==========');
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('================================\n');

    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }
};