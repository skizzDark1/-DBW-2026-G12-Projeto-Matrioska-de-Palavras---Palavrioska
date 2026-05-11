const bcrypt = require("bcrypt");
const User = require("../models/Users");

exports.mostrarRegisto = (req, res) => {
    res.render("registar", { erro: null });
};

exports.registar = async (req, res) => {
    try {
        const { nome, email, password } = req.body;

        if (!nome || !email || !password) {
            return res.render("registar", {
                erro: "Preenche todos os campos."
            });
        }

        const existe = await User.findOne({ email });

        if (existe) {
            return res.render("registar", {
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

        res.render("registar", {
            erro: "Erro ao criar conta."
        });
    }
};