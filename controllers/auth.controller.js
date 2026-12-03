import { login as loginService } from '../services/auth.service.js';
export function login(req, res) {
  res.json(loginService(req.body));
}
