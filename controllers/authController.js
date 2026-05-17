const bcrypt = require("bcrypt");
const User = require("../models/Users");

exports.mostrarRegisto = (req, res) => {
    res.render("register", { erro: null });
};

exports.registar = async (req, res) => {
    try {
        const { nome, email, password } = req.body;

        if (!nome || !email || !password) {
            return res.render("register", {
                erro: "Preenche todos os campos."
            });
        }

        const existe = await User.findOne({ email });

        if (existe) {
            return res.render("register", {
                erro: "Este email já está registado."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await User.create({
            nome,
            email,
            passwordHash
        });

        res.redirect("/login");

    } catch (err) {
        console.error(err);

        res.render("register", {
            erro: "Erro ao criar conta."
        });
    }
};