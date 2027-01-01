
import nodemailer from "nodemailer";

export const sendContactMessage = async (req, res) => {

    const { name, email, message } = req.body;

    // Validate required fields
    if (!name || !email || !message) {
        return res.status(400).json({
            message: "Please fill in all fields."
        });
    }

    // Remove unnecessary spaces
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    // Validate lengths
    if (
        cleanName.length > 100 ||
        cleanEmail.length > 254 ||
        cleanMessage.length > 5000
    ) {
        return res.status(400).json({
            message: "One or more fields are too long."
        });
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        });
    }

    try {

        // Configure Gmail
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        // Send email to the website owner
        await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: process.env.EMAIL_USER,

            replyTo: cleanEmail,

            subject: `Savor Contact Message from ${cleanName}`,

            text: `
You received a new message through Savor!

Name: ${cleanName}

Email: ${cleanEmail}

Message:
${cleanMessage}
            `

        });

        return res.status(200).json({
            message: "Your message has been sent successfully!"
        });

    } catch (error) {

        console.error("Contact email error:", error.message);

        return res.status(500).json({
            message: "Could not send your message. Please try again later."
        });
    }
};
