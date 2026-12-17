
const demoReadOnlyMiddleware = (req, res, next) => {
  if (req.user && req.user.isDemo === true) {
    return res.status(403).json({
      success: false,
      message:
        "This is a read-only demo account. You cannot modify school records.",
    });
  }

  next();
};

module.exports = demoReadOnlyMiddleware;
