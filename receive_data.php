<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// Database connection (XAMPP MySQL)
$servername = "localhost";
$username = "root"; // Default XAMPP username
$password = ""; // Default XAMPP password
$dbname = "siakad"; // Database name, create this in phpMyAdmin

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(["error" => "Connection failed: " . $conn->connect_error]));
}

// Receive JSON data from Siakad app
$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['type'])) {
    echo json_encode(["error" => "Invalid data or missing type"]);
    exit;
}

// Determine table based on type
$table = '';
switch ($data['type']) {
    case 'guru_absensi':
        $table = 'guru_absensi';
        break;
    case 'siswa_terpadu_absensi':
        $table = 'siswa_terpadu_absensi';
        break;
    case 'pramuka_absensi':
        $table = 'pramuka_absensi';
        break;
    default:
        echo json_encode(["error" => "Unknown data type"]);
        exit;
}

// Prepare data for insertion
$insertData = $data;
unset($insertData['type']); // Remove type from data to insert

$fields = implode(',', array_keys($insertData));
$values = implode(',', array_map(function($v) use ($conn) {
    return "'" . $conn->real_escape_string(is_array($v) ? json_encode($v) : $v) . "'";
}, array_values($insertData)));

$sql = "INSERT INTO $table ($fields) VALUES ($values)";

if ($conn->query($sql) === TRUE) {
    // Send data to Google Drive via Google Apps Script
    $apps_script_url = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"; // Replace with actual Apps Script URL

    $ch = curl_init($apps_script_url);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    $response = curl_exec($ch);
    curl_close($ch);

    echo json_encode(["success" => "Data inserted into XAMPP database and sent to Google Drive", "response" => $response]);
} else {
    echo json_encode(["error" => "Error inserting data: " . $conn->error]);
}

$conn->close();
?>
