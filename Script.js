$(document).ready(function () {
    $("#display").css("direction", "rtl");

    const btn = ["%", "CE", "C", "/",
        "7", "8", "9", "X",
        "4", "5", "6", "-",
        "1", "2", "3", "+",
        "+/-", "0", ",", "="
    ];

    const btns = $("#botoes");
    let valor = "";

    btn.forEach(label => {
        const botao = $("<button></button>");
        botao.text(label);
        botao.addClass("btn");

        if (!isNaN(label)) {
            botao.addClass("numero");
        } else if (["+", "-", "X", "/"].includes(label)) {
            botao.addClass("operador");
        } else {
            botao.addClass("funcao");
        }

        botao.on("click", function () {
            if ($(this).hasClass("numero")) {
                valor += label;
            } else if ($(this).hasClass("operador")) {
                if (/[\+\-X\/]$/.test(valor)) {
                    valor = valor.slice(0, -1) + label;
                } else {
                    valor += label;
                }
            }

            switch (label) {
                case "=":
                    calcular();
                    break;
                case "CE":
                    valor = valor.slice(0, -1);
                    atualizarDisplay();
                    break;
                case "C":
                    valor = "";
                    atualizarDisplay();
                    break;
                case "+/-":
                    let partes = valor.split(/([\+\-X\/])/);
                    if (partes.length >= 3) {
                        let operador = partes[partes.length - 2];
                        if (operador === "+") partes[partes.length - 2] = "-";
                        else if (operador === "-") partes[partes.length - 2] = "+";
                    } else if (partes.length === 1) {
                        let numero = partes[0];
                        partes[0] = numero.startsWith("-") ? numero.slice(1) : "-" + numero;
                    }
                    valor = partes.join("");
                    atualizarDisplay();
                    break;
                case ",":
                case ".":
                    let numeros = valor.split(/[\+\-X\/]/);
                    let ultimoNumero = numeros[numeros.length - 1];
                    if (!ultimoNumero.includes(",")) {
                        valor += ultimoNumero === "" ? "0," : ",";
                        atualizarDisplay();
                    }
                    break;
                default:
                    atualizarDisplay();
                    break;
            }

            atualizarDisplay();
        });

        btns.append(botao);
    });

    $(document).on("keyup", function (e) {
        let tecla = e.key;

        if (/^[0-9]$/.test(tecla)) {
            valor += tecla;
            atualizarDisplay();
        } else if (["+", "-", "X", "/", "%"].includes(tecla)) {
            if (/[\+\-X\/]$/.test(valor)) {
                valor = valor.slice(0, -1) + tecla;
            } else {
                valor += tecla;
            }
            atualizarDisplay();
        }

        switch (tecla) {
            case "Enter":
            case "=":
                calcular();
                break;
            case "Backspace":
                valor = valor.slice(0, -1);
                atualizarDisplay();
                break;
            case "Escape":
                valor = "";
                atualizarDisplay();
                break;
            case ",":
            case ".":
                let numeros = valor.split(/[\+\-X\/]/);
                let ultimoNumero = numeros[numeros.length - 1];
                if (!ultimoNumero.includes(",")) {
                    valor += ultimoNumero === "" ? "0," : ",";
                    atualizarDisplay();
                }
                break;
            default:
                break;
        }

        if (/^[0-9]$/.test(tecla) || ["+", "-", "X", "/", "%"].includes(tecla)) {
            $("#display").css("direction", "rtl");
        }
    });

    function atualizarDisplay() {
        const display = $("#display");
        $("#display").val(valor ? " " + valor : "");
        display[0].scrollLeft = display[0].scrollWidth;
    }

    function calcular() {
        try {
            let expressao = valor
                .replace(/X/g, "*")
                .replace(/,/g, ".")
                .replace(/(\d+)%/g, (match, numero) => Number(numero) / 100);

            let resultado = eval(expressao);
            resultado = parseFloat(resultado.toFixed(6));

            valor = String(resultado).replace(".", ",");
            $("#display").css("direction", "ltr");
            atualizarDisplay();
        } catch {
            valor = "Erro";
            atualizarDisplay();
            valor = "";
        }
    }
});
