
import 'dotenv/config'
import readline from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import bcrypt from 'bcryptjs'

import sequelize, { connectDB } from '../config/database.js'
import { User } from '../models/index.js'

const askHidden = (prompt) => {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
      reject(
        new Error('Please run this script in a normal PowerShell terminal.')
      )
      return
    }

    stdout.write(prompt)

    let answer = ''

    const finish = (value) => {
      stdin.removeListener('data', onData)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\n')
      resolve(value)
    }

    const onData = (key) => {
      if (key === '\u0003') {
        stdin.removeListener('data', onData)
        stdin.setRawMode(false)
        stdin.pause()
        stdout.write('\n')
        reject(new Error('Admin creation cancelled.'))
        return
      }

      if (key === '\r' || key === '\n') {
        finish(answer)
        return
      }

      if (key === '\u0008' || key === '\u007f') {
        if (answer.length > 0) {
          answer = answer.slice(0, -1)
          stdout.write('\b \b')
        }
        return
      }

      if (key >= ' ') {
        answer += key
        stdout.write('*')
      }
    }

    stdin.setEncoding('utf8')
    stdin.setRawMode(true)
    stdin.resume()
    stdin.on('data', onData)
  })
}

const createAdmin = async () => {
  let connectionOpened = false

  try {
    await connectDB()
    connectionOpened = true

    const rl = readline.createInterface({
      input: stdin,
      output: stdout,
    })

    const name = (await rl.question('Admin name: ')).trim()
    const email = (await rl.question('Admin email: ')).trim().toLowerCase()

    rl.close()

    if (!name || name.length > 100) {
      throw new Error('Name is required and must be 100 characters or fewer.')
    }

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

    if (!emailIsValid || email.length > 255) {
      throw new Error('Please enter a valid email address.')
    }

    const existingAdmin = await User.findOne({
      where: { email },
    })

    if (existingAdmin) {
      throw new Error(
        'An account with this email already exists. Use a different email.'
      )
    }

    const password = await askHidden('Admin password (minimum 8 characters): ')

    if (password.length < 8) {
      throw new Error('Password must contain at least 8 characters.')
    }

    const confirmPassword = await askHidden('Confirm admin password: ')

    if (password !== confirmPassword) {
      throw new Error('The passwords do not match.')
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      verificationStatus: 'not_required',
      accountStatus: 'active',
    })

    console.log('\nAdmin account created successfully.')
    console.log(`Admin ID: ${admin.id}`)
    console.log(`Name: ${admin.name}`)
    console.log(`Email: ${admin.email}`)
    console.log('Role: admin')
    console.log('\nYou can now log in through the normal NutriShare login endpoint.')
  } catch (error) {
    console.error('\nAdmin creation failed:', error.message)
    process.exitCode = 1
  } finally {
    if (connectionOpened) {
      await sequelize.close()
    }
  }
}

createAdmin()
