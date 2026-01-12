import { Router } from "express";
import { ENV } from "../../_core/env";

const router = Router();

/**
 * Bridge inter-sandbox
 * Point d'entrée unique pour la sandbox B
 */
router.get("/sandbox/bridge", (req, res) => {
  const auth = req.headers.authorization;

  if (!auth || auth !== `Bearer ${ENV.sandboxApiKey}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Pour l'instant : test de connexion
  // Étape suivante : retourner les rendez-vous ici
  return res.json({
    success: true,
    scope: "sandbox-bridge",
    message: "Bridge OK",
  });
});

export default router;
