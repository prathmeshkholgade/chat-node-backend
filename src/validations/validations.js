const Joi = require("joi");

const baseUserSchema = {
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(50).required(),
};

const loginSchema = Joi.object({
    ...baseUserSchema,
});

const signUpSchema = Joi.object({
    fullName: Joi.string().min(3).max(50).required(),
    ...baseUserSchema,
});

const groupSchema = Joi.object({
    name: Joi.string().min(3).max(50).required(),
    description: Joi.string().min(3).max(250).required(),
    image: Joi.string(),
    memberIds: Joi.array().items(Joi.number().integer().positive()).min(1).required()
});


const updateGroupSchema = Joi.object({
    name: Joi.string().min(3).max(50),
    description: Joi.string().min(3).max(250),
    image: Joi.string(),
    memberIds: Joi.array().items(Joi.number().integer().positive()).min(1)
});

module.exports = { baseUserSchema, signUpSchema, loginSchema, groupSchema,updateGroupSchema }













