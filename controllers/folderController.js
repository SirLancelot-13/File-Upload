const prisma = require('../prismaClient');
const fs = require('fs');

async function deleteFolderRecursive(folderId, userId) {
    // specific helper to gather all file paths before deleting from DB
    // Because of foreign keys, if we just traverse, we might face race conditions if we don't hold them,
    // but here we just need paths.
    // Actually, simple recursion:

    // 1. Get current folder with files and children
    const folder = await prisma.folder.findUnique({
        where: { id: folderId, userId },
        include: { files: true, children: true }
    });

    if (!folder) return;

    // 2. Delete files in this folder from disk
    for (const file of folder.files) {
        if (file.path && fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
    }

    // 3. Recurse for children
    for (const child of folder.children) {
        await deleteFolderRecursive(child.id, userId);
    }
}

exports.getDashboard = async (req, res, next) => {
    try {
        let folderId = req.query.folderId ? parseInt(req.query.folderId) : null;
        let currentFolder = null;

        if (folderId) {
            currentFolder = await prisma.folder.findUnique({
                where: { id: folderId },
                include: { parent: true }
            });

            // Handle case where folder doesn't exist (e.g., deleted)
            if (!currentFolder) {
                return res.redirect('/');
            }

            // Security check: ensure folder belongs to user
            if (currentFolder.userId !== req.user.id) {
                return res.status(403).send('Unauthorized access to folder');
            }
        } else {
            // Find root folder
            currentFolder = await prisma.folder.findFirst({
                where: { userId: req.user.id, parentId: null }
            });
            if (!currentFolder) {
                // Fallback if no root folder (shouldn't happen with correct reg flow)
                return res.render('dashboard', { folders: [], files: [], currentFolder: null });
                // Or create one?
            }
            folderId = currentFolder.id;
        }

        const folders = await prisma.folder.findMany({
            where: { parentId: folderId, userId: req.user.id }
        });

        const files = await prisma.file.findMany({
            where: { folderId: folderId, userId: req.user.id }
        });

        res.render('dashboard', { folders, files, currentFolder });
    } catch (err) {
        next(err);
    }
};

exports.createFolder = async (req, res, next) => {
    try {
        const { name, parentId } = req.body;
        await prisma.folder.create({
            data: {
                name,
                userId: req.user.id,
                parentId: parentId ? parseInt(parentId) : null
            }
        });
        res.redirect(`/?folderId=${parentId || ''}`);
    } catch (err) {
        next(err);
    }
};

exports.updateFolder = async (req, res, next) => {
    try {
        const { folderId, name } = req.body;
        await prisma.folder.update({
            where: { id: parseInt(folderId), userId: req.user.id },
            data: { name }
        });
        res.redirect('back');
    } catch (err) {
        next(err);
    }
};

exports.deleteFolder = async (req, res, next) => {
    try {
        const folderId = parseInt(req.body.folderId);

        // Find folder first to get its parentId (for redirect) and verify ownership
        const folder = await prisma.folder.findUnique({
            where: { id: folderId, userId: req.user.id }
        });

        if (!folder) {
            return res.status(404).send("Folder not found");
        }

        // Clean up files from disk recursively
        await deleteFolderRecursive(folderId, req.user.id);

        // Database delete (cascades to files and child folders)
        await prisma.folder.delete({
            where: { id: folderId }
        });

        // Determine redirect
        const currentReferer = req.get('Referrer') || '';
        if (currentReferer.includes(`folderId=${folderId}`)) {
            // We deleted the folder we were viewing
            if (folder.parentId) {
                res.redirect(`/?folderId=${folder.parentId}`);
            } else {
                res.redirect('/');
            }
        } else {
            res.redirect('back');
        }
    } catch (err) {
        console.error(err);
        next(err);
    }
};
