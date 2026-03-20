import joi from "joi";

export const createPostValidation = (data) => {
  const schema = joi.object({
    content: joi.string().min(3).max(5000).required(),
    mediaIds:joi.array().optional()
  });
  return schema.validate(data);
};
