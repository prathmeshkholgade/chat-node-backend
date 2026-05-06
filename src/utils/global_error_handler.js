module.exports.globalErrorHandler = (err, req, res, next) => {
    const { message = "something went wrong", status = 500 } = err;
    return res.json({ message, status })
}
