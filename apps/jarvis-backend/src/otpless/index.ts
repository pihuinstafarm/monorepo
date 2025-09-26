import jwt from "jsonwebtoken";
import jwkToPem from "jwk-to-pem";

let jwksCache = {
  keys: [
    {
      kty: "RSA",
      kid: "pk0183",
      n: "tfcggKbl2NQTrVf63uRi0zYyppFd4Vk3xPiu4fYug7MmNf5Vg5_9RNr7jjchWx0bCkB13ALyPEs8SJggGLnfzMigzXiVaDjjuuIdQKSYtZGfo6dnxg8EMPwUT9GCKcZuIM4dyYGHXMSP-Wa9XtyfuU2oR88MXfSmyDZDe7o5Lfi6Lpgw0sNQmG_eSnCbC11-CyvnCnYSeO4f4--X1TqaaXAczZlcJZK71lndFOYjx_4oSj2PAW57SkJLCep-FDgX74aEwBuqtwaGqyInt7bvAA36kRJcySPNW6KF139Wi4-dsOqvHPZNtkgO8ZLiE-Zd9LJdwcYf-PldOiEixqh5qw",
      e: "AQAB",
    },
  ],
};

let jwksLastFetched = 0;
const JWKS_CACHE_TIME = 3600000; // 1 hour in milliseconds

// Function to fetch and cache the JWKS
async function getJWKS() {
  try {
    if (jwksCache && Date.now() - jwksLastFetched < JWKS_CACHE_TIME) {
      return jwksCache; // Return cached JWKS if still valid
    }

    const jwksUrl = "https://otpless.com/.well-known/jwks";
    const response = await fetch(jwksUrl);
    const jwks = await response.json();

    if (!jwks || !jwks.keys || jwks.keys.length === 0) {
      throw new Error("Invalid JWKS: No keys found.");
    }

    jwksCache = jwks;
    jwksLastFetched = Date.now();
    return jwks;
  } catch (err) {
    if (err instanceof Error) {
      console.log(err.message);
    }
    console.log("Failed to get OTPLESS public keys.");
    return jwksCache;
  }
}

// Function to validate the JWT token
export async function verifyJwt(token: string): Promise<string> {
  const otplessAppId = process.env["OTPLESS_APPID"];
  const clientSecret = process.env["OTPLESS_CLIENTSECRET"];
  try {
    // 1. Decode the token (without verifying the signature) to get the header and payload
    const decodedToken = jwt.decode(token, { complete: true });

    if (!decodedToken) {
      throw new Error("Invalid JWT: Could not decode token.");
    }

    const { header, payload } = decodedToken;

    if (typeof payload === "string") {
      throw new Error("Invalid JWT Payload.");
    }

    // 2. Check the issuer (iss) claim
    const expectedIssuer = "https://otpless.com";
    if (payload.iss !== expectedIssuer) {
      throw new Error(
        `Invalid JWT: Issuer is not ${expectedIssuer}. Found: ${payload.iss}`
      );
    }

    // 3. Check the algorithm in the token header
    if (header.alg !== "RS256") {
      throw new Error(
        `Invalid JWT: Expected RS256 algorithm, but got ${header.alg}`
      );
    }

    // 4. Fetch the JWKS (JSON Web Key Set)
    const jwks = await getJWKS();

    // 5. Find the key matching the kid in the token header
    const key = jwks.keys.find((k: any) => k.kid === header.kid);
    if (!key) {
      throw new Error("Invalid JWT: Key not found in JWKS.");
    }

    // 6. Convert the JWK to a PEM-formatted public key
    const publicKey = jwkToPem(key);

    // 7. Verify the token signature, expiry, and audience
    const expectedAud = `${clientSecret}-${otplessAppId}`;
    try {
      jwt.verify(token, publicKey, {
        algorithms: ["RS256"], // Specify the algorithm
        audience: payload.aud ? expectedAud : undefined,
      });
    } catch (err) {
      throw new Error("JWT Verification Failed: " + err);
    }
    // If we reach here, the token is valid
    if (payload.mobile) {
      return payload.mobile;
    }
    if (payload.phone_number) {
      return payload.phone_number;
    }
    throw new Error("JWT does not contain phone number.");
  } catch (error) {
    const _token = process.env["NODE_ENV"] === "development" && token;
    if (error instanceof Error) {
      console.log(`OTPLESS AUTH Failure: token=${_token || ""}`, error.message);
    } else {
      console.log(`OTPLESS AUTH Failure: token=${_token || ""}`, error);
    }
    throw error;
  }
}
