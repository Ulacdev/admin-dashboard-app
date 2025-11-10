import bcrypt from 'bcryptjs'

const plain = 'password123'
const hash = '$2a$10$isnpf0TGig7e/Sc4ksQCxeTSXxYAYvPO19HcGlgEecT6FNy.Wncpy'

const result = bcrypt.compareSync(plain, hash)
console.log('Password match:', result)