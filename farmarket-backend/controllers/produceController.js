const Produce = require('../models/Produce');

// VIEW PRODUCE
exports.viewProduce = async (req, res) => {
  try {
    const produceList = await Produce.find({ isActive: true }).lean();

    // normalize farmer field to always be a string
    const normalized = produceList.map((item) => ({
      ...item,
      farmer: item.farmer.toString(),
    }));

    res.json(normalized);
  } catch (error) {
    console.error("View produce error", error);
    res.status(500).json({ error: "Server error!" });
  }
};

// SEARCH PRODUCE
exports.searchProduce = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: "Search query parameter is required" });
    }

    const results = await Produce.find({
      isActive: true,
      $or: [
        { name: { $regex: query, $options: "i" } },
        { category: { $regex: query, $options: "i" } },
      ],
    }).lean();

    const normalized = results.map((item) => ({
      ...item,
      farmer: item.farmer.toString(),
    }));

    res.json(normalized);
  } catch (error) {
    console.error("Search produce error!", error);
    res.status(500).json({ error: "Server error!" });
  }
};

// ADD PRODUCE (FARMER ONLY)
exports.addProduce = async (req, res) => {
  try {
    const { name, description, category, mass, price, stock, image } = req.body;

    const produce = new Produce({
      name,
      description,
      category,
      mass,
      price,
      stock,
      image: image ? [image] : [],
      isActive: true,
      farmer: req.user.id, // logged-in farmer
    });

    await produce.save();
    res.status(201).json({ message: "Produce added successfully!", produce });
  } catch (error) {
    console.error("Add produce error!", error);
    res.status(500).json({ error: "Server error!" });
  }
};

// UPDATE PRODUCE (FARMER ONLY)
exports.editProduce = async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return res.status(404).json({ error: "Produce not found!" });

    if (produce.farmer.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to edit this produce!" });
    }

    const allowedFields = [
      "name",
      "category",
      "description",
      "mass",
      "price",
      "stock",
      "image",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "image") {
          if (typeof req.body.image === "string" && req.body.image.trim() !== "") {
            produce.image = [req.body.image];
          }
        } else {
          produce[field] = req.body[field];
        }
      }
    });

    await produce.save();

    res.status(200).json({
      message: "Produce updated successfully!",
      produce,
    });
  } catch (error) {
    console.error("Update produce error!", error);
    res.status(500).json({ error: "Server error!" });
  }
};

// DELETE PRODUCE (FARMER ONLY)
exports.deleteProduce = async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return res.status(404).json({ error: "Produce not found!" });

    if (produce.farmer.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to delete this produce!" });
    }

    await Produce.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Produce deleted successfully!" });
  } catch (error) {
    console.error("Delete produce error!", error);
    res.status(500).json({ error: "Server error!" });
  }
};

// ARCHIVE PRODUCE (FARMER ONLY)
exports.archiveProduce = async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return res.status(404).json({ error: "Produce not found!" });

    produce.isActive = false;
    await produce.save();

    res.status(201).json({ message: "Produce archived successfully!", produce });
  } catch (error) {
    console.error("Archive produce error!", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ACTIVATE PRODUCE (FARMER ONLY)
exports.activateProduce = async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return res.status(404).json({ error: "Produce not found!" });

    produce.isActive = true;
    await produce.save();

    res.status(201).json({ message: "Produce activated successfully!", produce });
  } catch (error) {
    console.error("Activate produce error!", error);
    res.status(500).json({ error: "Server error!" });
  }
};
