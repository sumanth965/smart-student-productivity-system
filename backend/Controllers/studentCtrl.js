const mongoose = require('mongoose');
const User = require('../Model/user');
const Task = require('../Model/task');

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

// ═════════════════════════════════════════════════════════════════════════════
// STUDENT CONTROLLER ENDPOINTS
// ═════════════════════════════════════════════════════════════════════════════

// GET all students
exports.getAllStudents = async (req, res) => {
    try {
        const students = await User.find({ role: 'student' })
            .select('-password')
            .populate('assignedTasks')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: students.length,
            data: students,
        });
    } catch (error) {
        console.error('Error fetching students:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// GET student by ID
exports.getStudentById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID' });
        }

        const student = await User.findById(req.params.id)
            .select('-password')
            .populate('assignedTasks');

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        return res.status(200).json({ success: true, data: student });
    } catch (error) {
        console.error('Error fetching student:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// CREATE new student
exports.createStudent = async (req, res) => {
    try {
        const { name, usn, phone, email, class: cls, section, rollNo, joinYear, passoutYear, parentPhone, status, notes, loginId, password, createdBy } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const normalizedLoginId = typeof loginId === 'string' ? loginId.trim() : '';

        // Validate required fields
        if (!name || !usn || !rollNo) {
            return res.status(400).json({ success: false, message: 'Name, USN, and Roll No are required' });
        }

        // Check if USN already exists
        const existingStudent = await User.findOne({ usn: usn.toUpperCase() });
        if (existingStudent) {
            return res.status(409).json({ success: false, message: 'A student with this USN already exists' });
        }

        // Check if loginId already exists
        if (normalizedLoginId) {
            const existingLogin = await User.findOne({ loginId: normalizedLoginId });
            if (existingLogin) {
                return res.status(409).json({ success: false, message: 'This login ID is already in use' });
            }
        }

        // Check if email already exists (when provided)
        if (normalizedEmail) {
            const existingEmail = await User.findOne({ email: normalizedEmail });
            if (existingEmail) {
                return res.status(409).json({ success: false, message: 'A user with this email already exists' });
            }
        }

        const effectiveLoginId = normalizedLoginId || usn.toUpperCase();
        if (!normalizedLoginId) {
            const existingLogin = await User.findOne({ loginId: effectiveLoginId });
            if (existingLogin) {
                return res.status(409).json({ success: false, message: 'This login ID is already in use' });
            }
        }

        // Create new student
        const newStudent = new User({
            name,
            usn: usn.toUpperCase(),
            phone: phone || '',
            // Keep optional unique fields undefined when blank to avoid duplicate key errors on empty strings
            email: normalizedEmail || undefined,
            class: cls || 'BCA',
            section: section || 'A',
            rollNo,
            joinYear: joinYear || new Date().getFullYear().toString(),
            passoutYear: passoutYear || (parseInt(new Date().getFullYear()) + 1).toString(),
            parentPhone: parentPhone || '',
            status: status || 'Active',
            notes: notes || '',
            loginId: effectiveLoginId,
            password: password || `${usn.toUpperCase()}@2026`,
            role: 'student',
            createdBy: createdBy || 'teacher',
            isActive: (status || 'Active') === 'Active',
        });

        await newStudent.save();

        const safeStudent = newStudent.toObject({ versionKey: false });
        delete safeStudent.password;

        return res.status(201).json({
            success: true,
            message: 'Student created successfully',
            data: safeStudent,
        });
    } catch (error) {
        console.error('Error creating student:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// UPDATE student
exports.updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID' });
        }

        const updates = { ...req.body };

        // Don't allow updates to loginId or password through this endpoint
        delete updates.loginId;
        delete updates.password;
        delete updates.role;

        // Normalize blank email so sparse unique index never collides on empty strings
        let unsetFields;
        if (updates.email !== undefined) {
            const normalizedEmail = typeof updates.email === 'string' ? updates.email.trim().toLowerCase() : '';
            if (!normalizedEmail) {
                delete updates.email;
                unsetFields = { email: '' };
            } else {
                const duplicate = await User.findOne({ email: normalizedEmail, _id: { $ne: id } });
                if (duplicate) {
                    return res.status(409).json({ success: false, message: 'A user with this email already exists' });
                }
                updates.email = normalizedEmail;
            }
        }

        // If status is being updated, sync isActive field
        if (updates.status) {
            updates.isActive = updates.status === 'Active';
        }

        // Ensure USN is uppercase if provided
        if (updates.usn) {
            updates.usn = updates.usn.toUpperCase();
        }

        const updateQuery = unsetFields ? { $set: updates, $unset: unsetFields } : updates;

        const updatedStudent = await User.findByIdAndUpdate(id, updateQuery, {
            new: true,
            runValidators: true,
        })
            .select('-password')
            .populate('assignedTasks');

        if (!updatedStudent) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        return res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: updatedStudent,
        });
    } catch (error) {
        console.error('Error updating student:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// DELETE student
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID' });
        }

        const deletedStudent = await User.findByIdAndDelete(id);

        if (!deletedStudent) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        // Remove this student from any assigned tasks and keep assignedCount accurate
        const affectedTasks = await Task.find({ assignedTo: id }).select('_id');
        if (affectedTasks.length > 0) {
            const affectedIds = affectedTasks.map((t) => t._id);
            await Task.updateMany(
                { _id: { $in: affectedIds } },
                { $pull: { assignedTo: id, completedBy: id } }
            );
            await Task.updateMany(
                { _id: { $in: affectedIds } },
                [{ $set: { assignedCount: { $size: '$assignedTo' } } }]
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Student deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting student:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// TASK CONTROLLER ENDPOINTS
// ═════════════════════════════════════════════════════════════════════════════

// GET all tasks
exports.getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate('assignedTo', 'name email usn class section')
            .populate('createdBy', 'name email role')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks,
        });
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// CREATE new task (assign to students)
exports.createTask = async (req, res) => {
    try {
        const { title, description, subject, class: cls, section, dueDate, priority, assignedTo, assignedCount, createdBy } = req.body;

        // Validate required fields
        if (!title || !description || !subject || !dueDate) {
            return res.status(400).json({
                success: false,
                message: 'Title, description, subject, and dueDate are required',
            });
        }

        // If assignedTo not provided, fetch students based on class/section filters
        let studentIds = assignedTo || [];

        if (studentIds.length === 0) {
            const query = { role: 'student', status: 'Active' };

            if (cls && cls !== 'All') {
                query.class = cls;
            }
            if (section && section !== 'All') {
                query.section = section;
            }

            const students = await User.find(query).select('_id');
            studentIds = students.map((s) => s._id);
        }

        // Create new task
        const newTask = new Task({
            title,
            description,
            subject,
            class: cls || 'All',
            section: section || 'All',
            dueDate: new Date(dueDate),
            priority: priority || 'Medium',
            assignedTo: studentIds,
            assignedCount: assignedCount || studentIds.length,
            createdBy: req.userId || createdBy || null,
            status: 'Pending',
        });

        await newTask.save();

        // Add task to students' assignedTasks
        await User.updateMany(
            { _id: { $in: studentIds } },
            { $push: { assignedTasks: newTask._id } }
        );

        await newTask.populate([
            { path: 'assignedTo', select: 'name email usn class section' },
            { path: 'createdBy', select: 'name email role' },
        ]);

        return res.status(201).json({
            success: true,
            message: `Task assigned to ${studentIds.length} students`,
            data: newTask,
        });
    } catch (error) {
        console.error('Error creating task:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// CREATE self-assigned task for a student
exports.createStudentSelfTask = async (req, res) => {
    try {
        const { studentId } = req.params;
        if (!isValidObjectId(studentId)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID' });
        }
        const { title, description, subject, dueDate, priority } = req.body;

        if (!title || !description || !subject || !dueDate) {
            return res.status(400).json({
                success: false,
                message: 'Title, description, subject, and dueDate are required',
            });
        }

        const student = await User.findOne({ _id: studentId, role: 'student' });
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        const selfTask = new Task({
            title,
            description,
            subject,
            class: student.class || 'All',
            section: student.section || 'All',
            dueDate: new Date(dueDate),
            priority: priority || 'Medium',
            assignedTo: [studentId],
            assignedCount: 1,
            createdBy: studentId,
            status: 'Pending',
        });

        await selfTask.save();

        await User.findByIdAndUpdate(studentId, { $push: { assignedTasks: selfTask._id } });

        await selfTask.populate([
            { path: 'assignedTo', select: 'name email usn class section' },
            { path: 'createdBy', select: 'name email role' },
        ]);

        return res.status(201).json({
            success: true,
            message: 'Self task created successfully',
            data: selfTask,
        });
    } catch (error) {
        console.error('Error creating self task:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// GET tasks by student ID
exports.getStudentTasks = async (req, res) => {
    try {
        const { studentId } = req.params;
        if (!isValidObjectId(studentId)) {
            return res.status(400).json({ success: false, message: 'Invalid student ID' });
        }

        const tasks = await Task.find({
            $or: [
                { assignedTo: studentId },
                { createdBy: studentId },
            ],
        })
            .populate('createdBy', 'name email role')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks,
        });
    } catch (error) {
        console.error('Error fetching student tasks:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// UPDATE task
exports.updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }
        const {
            status,
            completedBy,
            uncompletedBy,
            title,
            description,
            subject,
            class: cls,
            section,
            dueDate,
            priority,
            assignedTo,
        } = req.body;

        const existingTask = await Task.findById(id);
        if (!existingTask) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        const updates = {};
        if (status) updates.status = status;
        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (subject !== undefined) updates.subject = subject;
        if (cls !== undefined) updates.class = cls;
        if (section !== undefined) updates.section = section;
        if (priority !== undefined) updates.priority = priority;
        if (dueDate !== undefined) updates.dueDate = new Date(dueDate);
        if (completedBy) {
            updates.$addToSet = { completedBy };
        }
        if (uncompletedBy) {
            updates.$pull = { completedBy: uncompletedBy };
        }

        const hasExplicitAssignment = Array.isArray(assignedTo);
        const hasClassOrSectionUpdate = cls !== undefined || section !== undefined;

        if (hasExplicitAssignment || hasClassOrSectionUpdate) {
            let nextAssignedIds = [];

            if (hasExplicitAssignment) {
                nextAssignedIds = assignedTo;
            } else {
                const targetClass = cls !== undefined ? cls : existingTask.class;
                const targetSection = section !== undefined ? section : existingTask.section;

                const query = { role: 'student', status: 'Active' };
                if (targetClass && targetClass !== 'All') query.class = targetClass;
                if (targetSection && targetSection !== 'All') query.section = targetSection;

                const students = await User.find(query).select('_id');
                nextAssignedIds = students.map((student) => student._id);
            }

            updates.assignedTo = nextAssignedIds;
            updates.assignedCount = nextAssignedIds.length;
        }

        const updatedTask = await Task.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        })
            .populate('assignedTo', 'name email usn class section')
            .populate('createdBy', 'name email role');

        if (updates.assignedTo) {
            const previousAssigneeIds = existingTask.assignedTo.map((assigneeId) => assigneeId.toString());
            const nextAssigneeIds = updates.assignedTo.map((assigneeId) => assigneeId.toString());

            const removedAssignees = previousAssigneeIds.filter((assigneeId) => !nextAssigneeIds.includes(assigneeId));
            const addedAssignees = nextAssigneeIds.filter((assigneeId) => !previousAssigneeIds.includes(assigneeId));

            if (removedAssignees.length > 0) {
                await User.updateMany(
                    { _id: { $in: removedAssignees } },
                    { $pull: { assignedTasks: id } }
                );
            }

            if (addedAssignees.length > 0) {
                await User.updateMany(
                    { _id: { $in: addedAssignees } },
                    { $addToSet: { assignedTasks: id } }
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: updatedTask,
        });
    } catch (error) {
        console.error('Error updating task:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// DELETE task
exports.deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid task ID' });
        }

        const deletedTask = await Task.findByIdAndDelete(id);

        if (!deletedTask) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        // Remove task from students' assignedTasks
        await User.updateMany(
            { _id: { $in: deletedTask.assignedTo } },
            { $pull: { assignedTasks: id } }
        );

        return res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting task:', error);
        return res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
