import { getBrowserName } from '../../utils/browserName.js';

export class AuthController {
  constructor({ authService }) {
    this.authService = authService;
  }

  // Arrow functions keep "this" when Express calls the handlers.
  login = async (req, res) => {
    const { username, password } = req.valid.body;
    const browserName = getBrowserName(req.get('User-Agent'));
    const data = await this.authService.login({ username, password, browserName });
    res.json({ success: true, data });
  };

  logout = async (req, res) => {
    await this.authService.logout(req.user.id, req.sessionId);
    res.json({ success: true, data: null });
  };

  me = (req, res) => {
    res.json({ success: true, data: req.user });
  };
}
