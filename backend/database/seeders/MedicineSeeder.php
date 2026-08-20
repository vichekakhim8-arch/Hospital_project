<?php

namespace Database\Seeders;

use App\Models\LabTest;
use App\Models\Medicine;
use App\Models\MedicineCategory;
use App\Models\Supplier;
use Illuminate\Database\Seeder;

class MedicineSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Antibiotics', 'description' => 'Medications that fight bacterial infections'],
            ['name' => 'Pain Relief', 'description' => 'Analgesics and antipyretics'],
            ['name' => 'Cardiovascular', 'description' => 'Medications for heart and blood pressure'],
            ['name' => 'Vitamins', 'description' => 'Nutritional supplements'],
            ['name' => 'Antihistamines', 'description' => 'Allergy relief medications'],
            ['name' => 'Antidiabetics', 'description' => 'Diabetes management medications'],
        ];

        foreach ($categories as $category) {
            MedicineCategory::firstOrCreate(['name' => $category['name']], $category);
        }

        $suppliers = [
            ['name' => 'MedPharm Distributors', 'contact_person' => 'Sam Roth', 'phone' => '012 500 111', 'email' => 'sales@medpharm.com', 'address' => 'Phnom Penh'],
            ['name' => 'HealthPlus Supplies', 'contact_person' => 'Nita Kao', 'phone' => '012 500 222', 'email' => 'orders@healthplus.com', 'address' => 'Siem Reap'],
        ];

        foreach ($suppliers as $supplier) {
            Supplier::firstOrCreate(['email' => $supplier['email']], $supplier);
        }

        $categoriesKeyed = MedicineCategory::all()->keyBy('name');
        $suppliersList = Supplier::all();

        $medicines = [
            ['name' => 'Amoxicillin 500mg', 'category' => 'Antibiotics', 'generic_name' => 'Amoxicillin', 'dosage' => '500mg', 'unit' => 'capsule', 'price' => 1.5, 'reorder_level' => 50, 'description' => 'Broad-spectrum antibiotic for bacterial infections'],
            ['name' => 'Paracetamol 500mg', 'category' => 'Pain Relief', 'generic_name' => 'Acetaminophen', 'dosage' => '500mg', 'unit' => 'tablet', 'price' => 0.3, 'reorder_level' => 200, 'description' => 'Pain reliever and fever reducer'],
            ['name' => 'Ibuprofen 200mg', 'category' => 'Pain Relief', 'generic_name' => 'Ibuprofen', 'dosage' => '200mg', 'unit' => 'tablet', 'price' => 0.5, 'reorder_level' => 150, 'description' => 'Non-steroidal anti-inflammatory drug'],
            ['name' => 'Metformin 850mg', 'category' => 'Antidiabetics', 'generic_name' => 'Metformin HCl', 'dosage' => '850mg', 'unit' => 'tablet', 'price' => 0.8, 'reorder_level' => 100, 'description' => 'First-line medication for type 2 diabetes'],
            ['name' => 'Amlodipine 5mg', 'category' => 'Cardiovascular', 'generic_name' => 'Amlodipine', 'dosage' => '5mg', 'unit' => 'tablet', 'price' => 1.0, 'reorder_level' => 100, 'description' => 'Calcium channel blocker for hypertension'],
            ['name' => 'Cetirizine 10mg', 'category' => 'Antihistamines', 'generic_name' => 'Cetirizine HCl', 'dosage' => '10mg', 'unit' => 'tablet', 'price' => 0.4, 'reorder_level' => 150, 'description' => 'Antihistamine for allergy relief'],
            ['name' => 'Vitamin C 1000mg', 'category' => 'Vitamins', 'generic_name' => 'Ascorbic Acid', 'dosage' => '1000mg', 'unit' => 'tablet', 'price' => 0.6, 'reorder_level' => 200, 'description' => 'Vitamin C supplement for immune support'],
            ['name' => 'Vitamin D3 2000IU', 'category' => 'Vitamins', 'generic_name' => 'Cholecalciferol', 'dosage' => '2000IU', 'unit' => 'softgel', 'price' => 0.7, 'reorder_level' => 200, 'description' => 'Vitamin D supplement for bone health'],
        ];

        foreach ($medicines as $index => $medicine) {
            Medicine::firstOrCreate(
                ['name' => $medicine['name']],
                [
                    'category_id' => $categoriesKeyed[$medicine['category']]->id,
                    'supplier_id' => $suppliersList[$index % $suppliersList->count()]->id,
                    'generic_name' => $medicine['generic_name'],
                    'dosage' => $medicine['dosage'],
                    'unit' => $medicine['unit'],
                    'price' => $medicine['price'],
                    'reorder_level' => $medicine['reorder_level'],
                    'stock_quantity' => 500,
                    'expiry_date' => now()->addYear(),
                    'description' => $medicine['description'],
                    'status' => 'active',
                ]
            );
        }

        $labTests = [
            ['name' => 'Complete Blood Count', 'code' => 'CBC', 'category' => 'Hematology', 'price' => 15, 'description' => 'Full blood panel test', 'turnaround_time' => '4 hours'],
            ['name' => 'Blood Glucose Test', 'code' => 'GLU', 'category' => 'Biochemistry', 'price' => 8, 'description' => 'Measures blood sugar levels', 'turnaround_time' => '2 hours'],
            ['name' => 'Lipid Profile', 'code' => 'LIP', 'category' => 'Biochemistry', 'price' => 20, 'description' => 'Cholesterol and triglycerides panel', 'turnaround_time' => '6 hours'],
            ['name' => 'Liver Function Test', 'code' => 'LFT', 'category' => 'Biochemistry', 'price' => 25, 'description' => 'Enzymes and proteins in the liver', 'turnaround_time' => '6 hours'],
            ['name' => 'Kidney Function Test', 'code' => 'KFT', 'category' => 'Biochemistry', 'price' => 25, 'description' => 'Creatinine, urea and electrolyte levels', 'turnaround_time' => '6 hours'],
            ['name' => 'Thyroid Panel', 'code' => 'THY', 'category' => 'Endocrinology', 'price' => 30, 'description' => 'TSH, T3 and T4 hormone levels', 'turnaround_time' => '8 hours'],
            ['name' => 'Urinalysis', 'code' => 'URI', 'category' => 'Hematology', 'price' => 10, 'description' => 'Physical and chemical urine examination', 'turnaround_time' => '2 hours'],
            ['name' => 'Chest X-Ray', 'code' => 'CXR', 'category' => 'Radiology', 'price' => 35, 'description' => 'Imaging of the chest area', 'turnaround_time' => '1 hour'],
        ];

        foreach ($labTests as $test) {
            LabTest::firstOrCreate(['code' => $test['code']], $test);
        }
    }
}