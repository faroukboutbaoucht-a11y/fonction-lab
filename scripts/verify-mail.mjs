const user = process.env.GMAIL_ADDRESS?.trim();
const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');

if (!user || !pass) {
  console.error('Renseigne GMAIL_ADDRESS et GMAIL_APP_PASSWORD dans ton fichier .env local.');
  process.exitCode = 1;
} else {
  const { default: nodemailer } = await import('nodemailer');
  const smtp = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  try {
    await smtp.verify();
    console.log('La connexion Gmail fonctionne.');
  } catch (error) {
    console.error(`La connexion Gmail a échoué (${error.code ?? 'erreur inconnue'}).`);
    process.exitCode = 1;
  } finally {
    smtp.close();
  }
}
