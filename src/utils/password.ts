import { scrypt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const BCRYPT_ROUNDS = 12;

export const hashPassword = (password: string): Promise<string> => {
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new RangeError("Senha excede o limite suportado pelo bcrypt");
  }
  return bcrypt.hash(password, BCRYPT_ROUNDS);
};

export const verifyPassword = async (
  password: string,
  passwordHash: string
): Promise<boolean> => {
  if (BCRYPT_HASH_PATTERN.test(passwordHash)) {
    if (Buffer.byteLength(password, "utf8") > 72) {
      return false;
    }
    return bcrypt.compare(password, passwordHash);
  }

  const parts = passwordHash.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") {
    return false;
  }

  const cost = Number(parts[1]);
  const blockSize = Number(parts[2]);
  const parallelization = Number(parts[3]);
  const salt = Buffer.from(parts[4], "hex");
  const expected = Buffer.from(parts[5], "hex");

  if (
    !Number.isSafeInteger(cost) ||
    cost < 1024 ||
    cost > 32768 ||
    (cost & (cost - 1)) !== 0 ||
    !Number.isSafeInteger(blockSize) ||
    blockSize < 1 ||
    blockSize > 16 ||
    !Number.isSafeInteger(parallelization) ||
    parallelization < 1 ||
    parallelization > 4 ||
    salt.length === 0 ||
    expected.length !== 64
  ) {
    return false;
  }

  const actual = await new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      expected.length,
      {
        N: cost,
        r: blockSize,
        p: parallelization,
        maxmem: 64 * 1024 * 1024,
      },
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(derivedKey);
      }
    );
  });

  return timingSafeEqual(actual, expected);
};
