import { Request, Response, NextFunction } from 'express';
import { IUser } from '../models/User';
interface AuthenticatedRequest extends Request {
    user?: IUser;
}
declare const authenticateToken: (req: Request, res: Response, next: NextFunction) => void;
export { authenticateToken, AuthenticatedRequest };
//# sourceMappingURL=auth.d.ts.map