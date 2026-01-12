const express = require("express");
const passport = require("passport");
const session = require("express-session");
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const path = require("path");
const prisma = require('./prismaClient');

const initializePassport = require('./passport-config');
initializePassport(passport);

const authRouter = require('./routers/authRouter');
const indexRouter = require('./routers/indexRouter');
const folderRouter = require('./routers/folderRouter');
const fileRouter = require('./routers/fileRouter');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
    session({
        cookie: {
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        },
        secret: 'secret',
        resave: true,
        saveUninitialized: true,
        store: new PrismaSessionStore(
            prisma,
            {
                checkPeriod: 2 * 60 * 1000,  // 2 minutes
                dbRecordIdIsSessionId: true,
                dbRecordIdFunction: undefined,
            }
        )
    })
);

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    next();
});

app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/folders', folderRouter);
app.use('/files', fileRouter);

app.use((req, res, next) => {
    res.status(404).render('404');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`app listening on port ${PORT}!`));