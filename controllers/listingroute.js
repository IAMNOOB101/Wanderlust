const Listing = require('../models/listing.js');
const cloudinary = require('../cloudConfig.js').cloudinary;

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render('listings/index.ejs', {allListings});
};

module.exports.renderNew = (req, res) => {
    res.render('listings/new.ejs');
};

module.exports.show = async (req, res, next) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({path: 'reviews', populate: {
            path: "author",
        },
    })
    .populate('owner');
    if(!listing) {
        req.flash("error", "Listing does not exsist ! ");
        return res.redirect('/listings');
    }
    console.log(listing);
    res.render('listings/show.ejs', { listing });
};

module.exports.addListing = async (req, res, next) => {
    const listingData = req.body.listing || {};
    if (!req.file && !listingData.image?.url){
        req.flash('error', "Please provide a URL / File image");
        return res.redirect('/listings/new');
    }
        const newListing = new Listing(listingData);
        newListing.owner = req.user._id;
        if (req.file) {
            newListing.image = {
                filename: req.file.filename || 'listingimage',
                url: req.file.path
            };
            req.flash('success', 'FIle image Uploaded and ');
        }else {
            newListing.image = {
                filename: 'listingimage',
                url: listingData.image.url
            };
        }
        await newListing.save();
        req.flash("success", "New Listing Added Successfully!");
        res.redirect('/listings');
};

module.exports.edit = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("success", "Listing Does not exists");
        return res.redirect('/listings');
    }
    res.render('listings/edit.ejs', { listing });
};

module.exports.update = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    const listingData = req.body.listing || {};
    if (!req.file && !listingData.image?.url && !listing.image?.url){
        req.flash('error', "Please provide either URL / File");
        return res.redirect(`/listings/${id}/edit`);
    }
    if (req.file) {
        listing.image = {
            filename: req.file.filename || 'listingimage',
            url: req.file.path
        };
        req.flash('success', 'File image uploaded and');
    } else if (listing.image?.url) {
        listing.image = {
            filename: 'listingimage',
            url: listingData.image.url
        };
        req.flash('success', "Image uploaded and ");
    }

    listing.title = listingData.title || listing.title;
    listing.description = listingData.description || listing.description;
    listing.price = listingData.price ||listing.price;
    listing.location = listingData.location || listing.location;
    listing.country = listingData.country || listing.country;

    await listing.save();
    req.flash("success", "Updated Successfully!");
    res.redirect(`/listings/${id}`);
};
    

module.exports.delete = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing Not found");
        return res.redirect('/listings');
    }
    if (listing.image && listing.image.filename && listing.image.url && !listing.image.url.startsWith('http')) {
        try{
            await cloudinary.uploader.destroy(listing.image.filename);
        } catch (err) {
            console.error("Cloudinary deletion error", err);
            req.flash('error', "Failed to delete image from cloud");
        }
    }
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Deleted Successfully!");
    res.redirect('/listings');
};
