import os
import sys
import json
import time
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import classification_report, confusion_matrix

import tensorflow as tf
from tensorflow.keras import layers, models, callbacks
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# Ensure reproducible seeds
np.random.seed(42)
tf.random.set_seed(42)

def main():
    print('=' * 65)
    print('  AGRITWIN AI CROP SCANNER: CNN + LSTM MODEL TRAINING')
    print('=' * 65)
    print(f'TensorFlow Version: {tf.__version__}')

    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    data_dir = os.path.join(base_dir, 'data', 'crop_dataset', 'rice leafs')
    train_dir = os.path.join(data_dir, 'train')
    test_dir = os.path.join(data_dir, 'test')
    
    out_dir = os.path.join(base_dir, 'models', 'crop_scanner')
    os.makedirs(out_dir, exist_ok=True)
    
    h5_path = os.path.join(out_dir, 'crop_scanner_cnn_lstm.h5')
    class_names_path = os.path.join(out_dir, 'class_names.json')
    metrics_path = os.path.join(out_dir, 'training_metrics.json')
    report_path = os.path.join(out_dir, 'classification_report.txt')
    cm_plot_path = os.path.join(out_dir, 'confusion_matrix.png')

    IMG_SIZE = (128, 128)
    BATCH_SIZE = 32
    EPOCHS = 18

    print(f'[CONFIG] Image Dimensions: {IMG_SIZE}')
    print(f'[CONFIG] Batch Size: {BATCH_SIZE}')
    print(f'[CONFIG] Max Epochs: {EPOCHS}')
    print(f'[CONFIG] Training Data: {train_dir}')
    print(f'[CONFIG] Test Data: {test_dir}')

    # 1. Setup Generators with Data Augmentation & 15% Validation Split
    train_datagen = ImageDataGenerator(
        rescale=1.0 / 255.0,
        rotation_range=20,
        width_shift_range=0.1,
        height_shift_range=0.1,
        shear_range=0.1,
        zoom_range=0.15,
        horizontal_flip=True,
        vertical_flip=True,
        brightness_range=[0.85, 1.15],
        fill_mode='nearest',
        validation_split=0.15
    )

    test_datagen = ImageDataGenerator(rescale=1.0 / 255.0)

    train_generator = train_datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training',
        shuffle=True,
        seed=42
    )

    val_generator = train_datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation',
        shuffle=False,
        seed=42
    )

    test_generator = test_datagen.flow_from_directory(
        test_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=False
    )

    # Class mappings
    class_indices = train_generator.class_indices
    # Invert so index -> name
    idx_to_class = {int(v): k for k, v in class_indices.items()}
    class_names = [idx_to_class[i] for i in range(len(idx_to_class))]
    print(f'[CLASSES] Identified {len(class_names)} classes:')
    for idx, name in enumerate(class_names):
        print(f'   [{idx}] {name}')

    with open(class_names_path, 'w', encoding='utf-8') as f:
        json.dump(class_names, f, indent=2)
    print(f'[CLASSES] Saved mapping to {class_names_path}')

    # Calculate Balanced Class Weights for Training
    train_classes = train_generator.classes
    weights = compute_class_weight('balanced', classes=np.unique(train_classes), y=train_classes)
    class_weights_dict = {int(i): float(w) for i, w in enumerate(weights)}
    print('[WEIGHTS] Balanced Class Weights applied to loss:')
    for i, w in class_weights_dict.items():
        print(f'   {class_names[i]}: {w:.3f}')

    # 2. Build CNN + LSTM Architecture
    print('\n[MODEL] Constructing CNN + LSTM Architecture...')
    inputs = layers.Input(shape=(IMG_SIZE[0], IMG_SIZE[1], 3), name='image_input')

    # --- CNN Visual Feature Extractor ---
    # Block 1
    x = layers.Conv2D(32, (3, 3), padding='same', activation='relu', name='conv1')(inputs)
    x = layers.BatchNormalization(name='bn1')(x)
    x = layers.MaxPooling2D((2, 2), name='pool1')(x) # (64, 64, 32)

    # Block 2
    x = layers.Conv2D(64, (3, 3), padding='same', activation='relu', name='conv2')(x)
    x = layers.BatchNormalization(name='bn2')(x)
    x = layers.MaxPooling2D((2, 2), name='pool2')(x) # (32, 32, 64)

    # Block 3
    x = layers.Conv2D(128, (3, 3), padding='same', activation='relu', name='conv3')(x)
    x = layers.BatchNormalization(name='bn3')(x)
    x = layers.MaxPooling2D((2, 2), name='pool3')(x) # (16, 16, 128)

    # Block 4
    x = layers.Conv2D(128, (3, 3), padding='same', activation='relu', name='conv4')(x)
    x = layers.BatchNormalization(name='bn4')(x)
    x = layers.MaxPooling2D((2, 2), name='pool4')(x) # (8, 8, 128)

    # --- Sequence Projection for LSTM ---
    # Feature map has shape (batch, 8, 8, 128).
    # Reshape into a sequence of 8 spatial horizontal/vertical leaf slices, each with 8*128 = 1024 features.
    x = layers.Reshape((8, 8 * 128), name='spatial_sequence_projection')(x)

    # --- LSTM Sequential Pattern Extractor ---
    x = layers.LSTM(128, return_sequences=True, dropout=0.25, name='lstm_sequence_layer_1')(x)
    x = layers.LSTM(64, return_sequences=False, dropout=0.25, name='lstm_sequence_layer_2')(x)

    # --- Dense Classification Head ---
    x = layers.Dense(128, activation='relu', name='dense_representation')(x)
    x = layers.BatchNormalization(name='bn_dense')(x)
    x = layers.Dropout(0.35, name='dropout_dense')(x)
    outputs = layers.Dense(len(class_names), activation='softmax', name='classification_output')(x)

    model = models.Model(inputs=inputs, outputs=outputs, name='Crop_Scanner_CNN_LSTM')

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.0008),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    model.summary()

    # 3. Callbacks
    cb = [
        callbacks.ModelCheckpoint(
            filepath=h5_path,
            monitor='val_accuracy',
            save_best_only=True,
            mode='max',
            verbose=1
        ),
        callbacks.EarlyStopping(
            monitor='val_accuracy',
            patience=5,
            restore_best_weights=True,
            verbose=1
        ),
        callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=2,
            min_lr=1e-6,
            verbose=1
        )
    ]

    # 4. Train Model
    print('\n[TRAIN] Starting model training...')
    start_time = time.time()
    history = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=EPOCHS,
        class_weight=class_weights_dict,
        callbacks=cb,
        verbose=1
    )
    training_duration = time.time() - start_time
    print(f'[TRAIN] Training finished in {training_duration:.2f} seconds ({training_duration / 60:.2f} minutes).')

    # Save final best model in .h5
    model.save(h5_path)
    print(f'[SAVE] Saved best performing CNN + LSTM model to {h5_path}')

    # 5. Evaluate on 2000 Held-Out Test Set Images
    print('\n[EVAL] Evaluating model on 2,000 held-out test images...')
    test_generator.reset()
    test_loss, test_acc = model.evaluate(test_generator, verbose=1)
    print(f'[EVAL] Test Loss: {test_loss:.4f} | Test Accuracy: {test_acc * 100:.2f}%')

    # Predict on test set for Confusion Matrix and Classification Report
    test_generator.reset()
    y_pred_probs = model.predict(test_generator, verbose=1)
    y_pred = np.argmax(y_pred_probs, axis=1)
    y_true = test_generator.classes

    report = classification_report(y_true, y_pred, target_names=class_names, digits=4)
    print('\n--- CLASSIFICATION REPORT ---')
    print(report)

    with open(report_path, 'w', encoding='utf-8') as f:
        f.write(report)
    print(f'[SAVE] Saved classification report to {report_path}')

    # Confusion Matrix
    cm = confusion_matrix(y_true, y_pred)
    fig, ax = plt.subplots(figsize=(10, 8))
    im = ax.imshow(cm, interpolation='nearest', cmap=plt.cm.Blues)
    ax.figure.colorbar(im, ax=ax)
    ax.set(
        xticks=np.arange(cm.shape[1]),
        yticks=np.arange(cm.shape[0]),
        xticklabels=class_names,
        yticklabels=class_names,
        title=f'Confusion Matrix - Rice Leaf CNN+LSTM (Test Acc: {test_acc*100:.1f}%)',
        ylabel='True Disease Class',
        xlabel='Predicted Disease Class'
    )
    plt.setp(ax.get_xticklabels(), rotation=45, ha="right", rotation_mode="anchor")

    thresh = cm.max() / 2.
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(j, i, format(cm[i, j], 'd'),
                    ha="center", va="center",
                    color="white" if cm[i, j] > thresh else "black")
    fig.tight_layout()
    plt.savefig(cm_plot_path, dpi=150)
    plt.close()
    print(f'[SAVE] Saved confusion matrix plot to {cm_plot_path}')

    # Save metrics JSON
    train_metrics = {
        'model_name': 'Crop_Scanner_CNN_LSTM',
        'architecture': 'CNN (4 Conv Blocks) + Sequence Projection + 2-Layer LSTM + Dense Softmax',
        'dataset': 'Rice Leaf Disease Dataset (Ai dataset.zip)',
        'classes': class_names,
        'training_samples': int(train_generator.n),
        'validation_samples': int(val_generator.n),
        'test_samples': int(test_generator.n),
        'training_duration_seconds': round(training_duration, 2),
        'best_val_accuracy': float(max(history.history['val_accuracy'])),
        'test_accuracy': float(test_acc),
        'test_loss': float(test_loss),
        'epochs_trained': len(history.history['loss']),
        'h5_path': h5_path,
        'class_names_path': class_names_path
    }

    with open(metrics_path, 'w', encoding='utf-8') as f:
        json.dump(train_metrics, f, indent=2)
    print(f'[SAVE] Saved metrics summary to {metrics_path}')

    print('\n' + '=' * 65)
    print('  MODEL TRAINING & EVALUATION COMPLETED SUCCESSFULLY!')
    print('=' * 65)

if __name__ == '__main__':
    main()
