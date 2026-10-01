tasks.register<Exec>("assembleDebug") {
    commandLine("npm", "run", "build")
}

tasks.register("assembleRelease") {
    dependsOn("assembleDebug")
}
