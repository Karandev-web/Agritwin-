import os
import zipfile
import sys
import time

def extract():
    zip_path = r'C:\Users\Karan Mishra\Downloads\Ai dataset.zip'
    dest_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), 'crop_dataset'))
    
    print(f'[EXTRACT] Source zip: {zip_path}')
    print(f'[EXTRACT] Destination: {dest_dir}')
    
    if not os.path.exists(zip_path):
        print(f'[ERROR] Zip file not found at {zip_path}')
        sys.exit(1)
        
    os.makedirs(dest_dir, exist_ok=True)
    
    start_time = time.time()
    with zipfile.ZipFile(zip_path, 'r') as z:
        members = z.infolist()
        print(f'[EXTRACT] Total items in zip: {len(members)}')
        
        # Only extract images and reports under 'rice leafs/'
        extracted_count = 0
        for m in members:
            # Extract to dest_dir stripping top 'rice leafs/' prefix if present
            # or keep structure
            z.extract(m, dest_dir)
            extracted_count += 1
            if extracted_count % 1000 == 0:
                print(f'[EXTRACT] Extracted {extracted_count}/{len(members)} items...')
                
    elapsed = time.time() - start_time
    print(f'[EXTRACT] Completed extracting {extracted_count} items in {elapsed:.2f} seconds.')

if __name__ == '__main__':
    extract()
