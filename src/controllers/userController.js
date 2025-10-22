"use strict";

import User from "../models/user.js";
import bcrypt from "bcrypt";

/**
 * @param {string | Buffer<ArrayBufferLike>} password
 */
async function generatePassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}

/**
 * @param {any} email
 */
async function checkUserExists(email) {
    const user = await User.findOne({email});
    return user;
}

/**
 * @param {{ body: { displayName: any; userName: any; email: any; password: any; phone: any; role: any; isActive: any; }; }} req
 * @param {{ status: (arg0: number) => { (): any; new (): any; json: { (arg0: { message?: string; displayName?: any; userName?: any; email?: any; hashPassword?: string; role?: any; phone?: any; isActive?: any; error?: string; }): void; new (): any; }; }; }} res
 */
async function createUser(req, res) {
    try {
        const { displayName, userName, email, password, phone, role, isActive } = req.body;
        const userExists = await checkUserExists(email);
        if (userExists) {
            return res.status(400).json({message: "User Already Exists"});
        }
        const hashPassword = await generatePassword(password);
        
        const newUser = new User({displayName, userName, email, hashPassword, role, phone, isActive});
        await newUser.save();
        res.status(201).json({displayName, userName, email, hashPassword, role, phone, isActive});
    }
    catch (error) {
        console.log(error);
        res.status(500).json({error: "User could not be created"});
    }
}

/**
 * @param {any} req
 * @param {{ status: (arg0: number) => { (): any; new (): any; json: { (arg0: { message?: string; users?: (import("mongoose").Document<unknown, {}, { createdAt: NativeDate; updatedAt: NativeDate; } & { displayName: string; userName: string; email: string; hashPassword: string; role: "leader" | "member" | "admin"; phone: string; isActive: boolean; }, {}, { timestamps: true; }> & { createdAt: NativeDate; updatedAt: NativeDate; } & { displayName: string; userName: string; email: string; hashPassword: string; role: "leader" | "member" | "admin"; phone: string; isActive: boolean; } & { _id: import("mongoose").Types.ObjectId; } & { __v: number; })[]; }): any; new (): any; }; }; }} res
 */
async function getUsers(req, res){
    const users = await User.find();

    if (!users || users.length === 0) {
        return res.status(404).json({message: "No users found"});
    }
    return res.status(200).json({users});
}

/**
 * @param {{ params: { userId: any; }; }} req
 * @param {{ status: (arg0: number) => { (): any; new (): any; json: { (arg0: { message?: string; user?: import("mongoose").Document<unknown, {}, { createdAt: NativeDate; updatedAt: NativeDate; } & { displayName: string; userName: string; email: string; hashPassword: string; role: "leader" | "member" | "admin"; phone: string; isActive: boolean; }, {}, { timestamps: true; }> & { createdAt: NativeDate; updatedAt: NativeDate; } & { displayName: string; userName: string; email: string; hashPassword: string; role: "leader" | "member" | "admin"; phone: string; isActive: boolean; } & { _id: import("mongoose").Types.ObjectId; } & { __v: number; }; }): any; new (): any; }; }; }} res
 */
async function getUser(req, res){

    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if(!user){
        return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
}

/**
 * @param {{ params: { userId: any; }; body: { displayName: any; userName: any; email: any; role: any; phone: any; isActive: any; }; }} req
 * @param {{ status: (arg0: number) => { (): any; new (): any; json: { (arg0: { message: string; user?: (import("mongoose").Document<unknown, {}, { createdAt: NativeDate; updatedAt: NativeDate; } & { displayName: string; userName: string; email: string; hashPassword: string; role: "leader" | "member" | "admin"; phone: string; isActive: boolean; }, {}, { timestamps: true; }> & { createdAt: NativeDate; updatedAt: NativeDate; } & { displayName: string; userName: string; email: string; hashPassword: string; role: "leader" | "member" | "admin"; phone: string; isActive: boolean; } & { _id: import("mongoose").Types.ObjectId; } & { __v: number; }) | null; }): any; new (): any; }; }; }} res
 */
async function updateUser(req, res){
    const { userId } = req.params;
    const { displayName, userName, email, role, phone, isActive } = req.body;

    const user = await User.findOne(userId);
    if(!user){
        return res.status(404).json({ message: "User not found"});
    }
    if(email && email !== user.email){
        const emailExists = await User.findOne({ email, _id: { $ne: userId}});
        if(emailExists){
            return res.status(400).json({ message: "Email already in use"});
        }
    }
    if(displayName) user.displayName = displayName;
    if(userName) user.userName = userName;
    if(email) user.email = email;
    if (phone) user.phone = phone;
    if(isActive !== undefined) user.isActive = isActive;

    await user.save();

    const updatedUser = await User.findById(userId).select("-hashPassword");
    return res.status(200).json({
        message: "Profile updated succesfully",
        user: updatedUser
    });

}

/**
 * @param {{ params: { userId: any; }; }} req
 * @param {{ status: (arg0: number) => { (): any; new (): any; json: { (arg0: { message: string; } | undefined): any; new (): any; }; }; }} res
 */
async function deleteUser(req, res){
    const { userId } = req.params;

    const user = await User.findByIdAndDelete(userId);
    if(!user){
        return res.status(404).json({message: "User not found"});
    }
    return res.status(200).json({message: "User successfully deleted"});
}

export { createUser, getUser, getUsers, deleteUser, updateUser };