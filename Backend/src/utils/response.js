const sendSuccess = (res, data, message, statusCode = 200) => {
  const responsePayload = {
    success: true,
  };

  if (data !== undefined) {
    responsePayload.data = data;
  }

  if (message !== undefined) {
    responsePayload.message = message;
  }

  return res.status(statusCode).json(responsePayload);
};

const sendError = (res, message, errors, statusCode = 500) => {
  const responsePayload = {
    success: false,
    message,
  };

  if (errors !== undefined) {
    responsePayload.errors = errors;
  }

  return res.status(statusCode).json(responsePayload);
};

module.exports = {
  sendSuccess,
  sendError,
};
