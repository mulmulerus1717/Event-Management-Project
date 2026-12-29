export function createAuthenticate({ authService }) {
  return async (req, res, next) => {
    const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
    const session = await authService.verifySession(scheme === 'Bearer' ? token : undefined);

    req.user = session.user;
    req.sessionId = session.sessionId;
    next();
  };
}
