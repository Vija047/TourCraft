import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
export declare const validate: (schema: Joi.ObjectSchema) => (req: Request, res: Response, next: NextFunction) => void;
export declare const schemas: {
    register: Joi.ObjectSchema<any>;
    login: Joi.ObjectSchema<any>;
    createTour: Joi.ObjectSchema<any>;
    updateTour: Joi.ObjectSchema<any>;
};
//# sourceMappingURL=validation.d.ts.map