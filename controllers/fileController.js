const multer = require('multer');
const prisma = require('../prismaClient');
const supabase = require('../supabaseClient');
const path = require('path');
const fs = require('fs');

const storage = multer.memoryStorage();


const upload = multer({ storage: storage });

exports.uploadMiddleware = upload.single('file');

exports.uploadFile = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded');
        }
        const { folderId } = req.body;

        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const filename = req.file.fieldname + '-' + uniqueSuffix + path.extname(req.file.originalname);

        const { data, error } = await supabase.storage
            .from('uploads')
            .upload(filename, req.file.buffer, {
                contentType: req.file.mimetype,
            });

        if (error) {
            throw error;
        }

        await prisma.file.create({
            data: {
                name: req.file.originalname,
                path: data.path, // Store the Supabase path
                size: req.file.size,
                userId: req.user.id,
                folderId: folderId ? parseInt(folderId) : null
            }
        });

        res.redirect(`/?folderId=${folderId || ''}`);
    } catch (err) {
        next(err);
    }
};

exports.getFileDetails = async (req, res, next) => {
    try {
        const fileId = parseInt(req.params.id);
        const file = await prisma.file.findUnique({
            where: { id: fileId }
        });

        if (!file || file.userId !== req.user.id) {
            return res.status(404).render('404');
        }

        res.render('file-details', { file });
    } catch (err) {
        next(err);
    }
};

exports.downloadFile = async (req, res, next) => {
    try {
        const fileId = parseInt(req.params.id);
        const file = await prisma.file.findUnique({
            where: { id: fileId }
        });

        if (!file || file.userId !== req.user.id) {
            return res.status(404).send('File not found');
        }

        const { data } = supabase.storage
            .from('uploads')
            .getPublicUrl(file.path);

        res.redirect(data.publicUrl);
    } catch (err) {
        next(err);
    }
};
