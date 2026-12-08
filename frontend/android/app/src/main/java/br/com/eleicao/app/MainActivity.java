package br.com.eleicao.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

// Tela principal do app Android. Ela abre a aplicação Angular dentro de uma WebView,
// e o EdgeToEdge faz o conteúdo ocupar a tela inteira, por trás da barra de status.
public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
