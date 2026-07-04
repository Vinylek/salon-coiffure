require("dotenv").config();
const bcrypt = require("bcryptjs");
const { sequelize, User, Service, Hairdresser } = require("../models");

async function seed() {
  try {
    await sequelize.sync();

    const adminEmail = process.env.ADMIN_EMAIL || "admin@salon.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin1234!";
    const adminName = process.env.ADMIN_NAME || "Administrateur";

    const [admin, adminCreated] = await User.findOrCreate({
      where: { email: adminEmail },
      defaults: {
        name: adminName,
        email: adminEmail,
        password: await bcrypt.hash(adminPassword, 10),
        role: "admin",
      },
    });
    console.log(
      adminCreated ? `Compte admin créé (${adminEmail}).` : `Compte admin déjà existant (${adminEmail}).`
    );

    const servicesCount = await Service.count();
    if (servicesCount === 0) {
      await Service.bulkCreate([
        {
          name: "Coupe homme",
          description: "Coupe classique avec finitions aux ciseaux et à la tondeuse.",
          price: 25,
          duration: "30",
          imageUrl: "/placeholder-service.png",
        },
        {
          name: "Coupe femme",
          description: "Coupe et brushing personnalisés selon la forme du visage.",
          price: 45,
          duration: "60",
          imageUrl: "/placeholder-service.png",
        },
        {
          name: "Coloration",
          description: "Coloration complète avec soin après-couleur.",
          price: 60,
          duration: "60",
          imageUrl: "/placeholder-service.png",
        },
        {
          name: "Barbe",
          description: "Taille et entretien de la barbe.",
          price: 15,
          duration: "30",
          imageUrl: "/placeholder-service.png",
        },
        {
          name: "Shampoing & Brushing",
          description: "Shampoing suivi d'un brushing.",
          price: 20,
          duration: "30",
          imageUrl: "/placeholder-service.png",
        },
      ]);
      console.log("Services de démonstration créés.");
    } else {
      console.log("Des services existent déjà, aucun service ajouté.");
    }

    const hairdressersCount = await Hairdresser.count();
    if (hairdressersCount === 0) {
      await Hairdresser.bulkCreate([
        { name: "Julie Martin", photoUrl: "/placeholder-avatar.png" },
        { name: "Karim Haddad", photoUrl: "/placeholder-avatar.png" },
        { name: "Sophie Bernard", photoUrl: "/placeholder-avatar.png" },
      ]);
      console.log("Coiffeurs de démonstration créés.");
    } else {
      console.log("Des coiffeurs existent déjà, aucun coiffeur ajouté.");
    }

    console.log("Seed terminé.");
    process.exit(0);
  } catch (err) {
    console.error("Erreur lors du seed :", err);
    process.exit(1);
  }
}

seed();
