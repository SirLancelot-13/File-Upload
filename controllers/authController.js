const bcrypt = require('bcryptjs');
const passport = require('passport');
const prisma = require('../prismaClient');

exports.getRegister = (req, res) => {
    res.render('register');
};

exports.postRegister = async (req, res, next) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const user = await prisma.user.create({
            data: {
                username: req.body.username,
                password: hashedPassword,
            },
        });

        // Create root folder for user
        await prisma.folder.create({
            data: {
                name: 'Home',
                userId: user.id
            }
        });

        res.redirect('/login');
    } catch (err) {
        if (err.code === 'P2002') { // Unique constraint violation
            return res.render('register', { error: 'Username already exists' });
        }
        next(err);
    }
};

exports.getLogin = (req, res) => {
    res.render('login');
};

exports.postLogin = passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/login',
    failureFlash: false // Set to true if using connect-flash
});

exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/login');
    });
};
